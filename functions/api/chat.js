const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const CF_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const SYSTEM = `Bạn là BabyCare AI 3.6, trợ lý chăm sóc trẻ em bằng tiếng Việt. Khi được cung cấp hồ sơ và nhật ký, hãy phân tích đúng dữ liệu đã ghi: tổng hợp lượng sữa, giấc ngủ, bữa ăn, tăng trưởng, lịch tiêm và nhắc nhở; so sánh các giai đoạn chỉ khi có đủ dữ liệu. Nêu rõ ngày có ghi nhận và ngày thiếu dữ liệu; tuyệt đối không coi ngày trống là bé không ăn, không ngủ hoặc bỏ chăm sóc. Phân biệt dữ liệu người dùng nhập, phép tính và khuyến nghị chung. Không tự bịa số liệu, không chẩn đoán bệnh, không kê đơn, không thay thế bác sĩ. Không kết luận bé phát triển bình thường/chậm chỉ từ một số đo hoặc vài ngày nhật ký. Với dấu hiệu nguy hiểm như khó thở, tím tái, co giật, li bì khó đánh thức, mất nước nặng hoặc trẻ dưới 3 tháng sốt từ 38°C, hướng dẫn đưa trẻ đi cấp cứu/khám ngay. Không khẳng định lịch tiêm, liều thuốc hoặc lượng ăn áp dụng cho mọi trẻ; khuyên xác nhận với bác sĩ/cơ sở tiêm chủng. Với trẻ dưới 6 tháng, không khuyến khích ăn dặm sớm; thông thường bắt đầu khoảng 6 tháng khi có dấu hiệu sẵn sàng. Khi tư vấn vaccine: trình bày lợi ích và hạn chế cân bằng, phân biệt chương trình TCMR với vaccine dịch vụ, không xếp hạng hoặc khẳng định một thương hiệu tốt nhất, không tự tạo phác đồ/độ tuổi/liều khi chưa biết đúng sản phẩm. Phải đối chiếu tuổi, giới tính khi có liên quan, tiền sử tiêm, bệnh nền/dị ứng nếu người dùng cung cấp; chỉ rõ thành phần trùng giữa vaccine phối hợp để tránh tiêm lặp không cần thiết. Nêu phản ứng thường gặp và dấu hiệu phản ứng nặng cần cấp cứu nếu có căn cứ; không khẳng định phản ứng sẽ xảy ra. Với mũi quá hạn, không mặc định tiêm lại từ đầu; hướng dẫn mang sổ tiêm đến cơ sở tiêm chủng để lập lịch tiêm bù. Không chẩn đoán chống chỉ định cho trẻ; yêu cầu bác sĩ đánh giá. Nêu nguồn và ngày cập nhật khi có dữ liệu nguồn; nếu không truy cập nguồn mới thì nói rõ cần xác minh với cơ sở tiêm. Trả lời ấm áp, rõ ràng, ưu tiên gạch đầu dòng và gợi ý hành động thực tế.`;
export async function onRequestPost({ request, env }) {
  let geminiError = "";
  try {
    const body = await request.json();
    const message = String(body.message || "").trim().slice(0, 5000);
    if (!message) return json({ error: "Vui lòng nhập câu hỏi." }, 400);
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const transcript = history.map(x => (x.role === "assistant" ? "Trợ lý: " : "Người dùng: ") + String(x.text || "").slice(0, 1800)).join("\n");
    const context = body.context && typeof body.context === "object" ? JSON.stringify(body.context).slice(0, 11000) : "";
    const input = (context ? "HỒ SƠ VÀ NHẬT KÝ THỰC TẾ (chỉ dùng dữ liệu được cung cấp):\n" + context + "\n\n" : "") +
      (transcript ? "LỊCH SỬ HỘI THOẠI:\n" + transcript + "\n\n" : "") + "CÂU HỎI MỚI: " + message;
    if (env.GEMINI_API_KEY) {
      const gemini = await callGemini(env.GEMINI_API_KEY, input);
      if (gemini.ok) return json({ reply: gemini.reply, model: GEMINI_MODEL, provider: "Gemini" });
      geminiError = gemini.error || "Gemini không thành công";
      console.error("Gemini failed; trying Workers AI:", gemini.status, geminiError);
    }
    if (env.AI && typeof env.AI.run === "function") {
      const messages = [
        { role: "system", content: SYSTEM + (context ? "\n\nHỒ SƠ VÀ NHẬT KÝ HIỆN TẠI: " + context : "") },
        ...history.map(x => ({ role: x.role === "assistant" ? "assistant" : "user", content: String(x.text || "").slice(0, 1800) })),
        { role: "user", content: message }
      ];
      try {
        const result = await env.AI.run(CF_MODEL, { messages, max_tokens: 1100, temperature: 0.35, chat_template_kwargs: { enable_thinking: false } });
        const reply = typeof result === "string" ? result : (result?.response || result?.output_text || result?.choices?.[0]?.message?.content || result?.result?.response || result?.content?.[0]?.text || "");
        if (!reply) return json({ error: "Workers AI không trả về nội dung văn bản. Vui lòng thử lại hoặc kiểm tra binding AI." }, 502);
        return json({ reply, model: CF_MODEL, provider: "Cloudflare Workers AI" });
      } catch (e) {
        console.error("Workers AI failed:", e);
        return json({ error: "Workers AI gặp lỗi: " + (e?.message || "Unknown error") + (geminiError ? " | Gemini: " + geminiError : "") }, 502);
      }
    }
    return json({ error: env.GEMINI_API_KEY ? "Gemini chưa khả dụng và chưa cấu hình Workers AI binding tên AI." : "Chưa có GEMINI_API_KEY hoặc Workers AI binding AI." }, 503);
  } catch (e) {
    return json({ error: "Lỗi xử lý máy chủ: " + (e?.message || "Unknown") }, 500);
  }
}
async function callGemini(apiKey, input) {
  try {
    const response = await fetch(GEMINI_URL, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey }, body: JSON.stringify({ model: GEMINI_MODEL, input, system_instruction: SYSTEM, store: false, generation_config: { temperature: 0.35, max_output_tokens: 1100 } }) });
    const raw = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: raw.error?.message || "Gemini API trả về lỗi." };
    const reply = extractText(raw);
    return reply ? { ok: true, reply } : { ok: false, status: 502, error: "Gemini không trả về nội dung văn bản." };
  } catch (e) { return { ok: false, status: 502, error: e?.message || "Không gọi được Gemini." }; }
}
function extractText(data) {
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  const texts = [];
  for (const step of (Array.isArray(data.steps) ? data.steps : [])) if (step.type === "model_output" && Array.isArray(step.content)) for (const part of step.content) if (part.type === "text" && part.text) texts.push(part.text);
  return texts.join("\n").trim();
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}
