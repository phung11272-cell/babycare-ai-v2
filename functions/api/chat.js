const GEMINI_MODEL = "gemini-3.5-flash-lite";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const CF_MODEL = "@cf/google/gemma-4-26b-a4b-it";
const SYSTEM = `Bạn là BabyCare AI, trợ lý thông tin chăm sóc trẻ em. Trả lời bằng tiếng Việt, rõ ràng, ấm áp, ngắn gọn và dựa trên bằng chứng. Không chẩn đoán bệnh, không kê đơn, không thay thế bác sĩ. Với dấu hiệu nguy hiểm như khó thở, tím tái, co giật, li bì khó đánh thức, mất nước nặng hoặc trẻ dưới 3 tháng sốt từ 38°C, hướng dẫn đưa trẻ đi cấp cứu/khám ngay. Không khẳng định lịch tiêm, liều thuốc hoặc lượng ăn là áp dụng cho mọi trẻ; khuyên xác nhận với bác sĩ/cơ sở tiêm chủng. Với trẻ dưới 6 tháng, không khuyến khích ăn dặm sớm; thông thường bắt đầu khoảng 6 tháng khi có dấu hiệu sẵn sàng.`;

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();
    const message = String(body.message || "").trim().slice(0, 5000);
    if (!message) return json({ error: "Vui lòng nhập câu hỏi." }, 400);

    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const transcript = history.map(x =>
      (x.role === "assistant" ? "Trợ lý" : "Người dùng") + ": " + String(x.text || "").slice(0, 2500)
    ).join("\n");
    const context = body.context && typeof body.context === "object" ? JSON.stringify(body.context).slice(0, 7000) : "";
    const input = (context ? "Thông tin bé và nhật ký do gia đình cung cấp (chỉ dùng để tham khảo, không tự suy diễn):\\n" + context + "\\n\\n" : "") + (transcript ? "Lịch sử hội thoại:\\n" + transcript + "\\n\\n" : "") + "Người dùng: " + message;

    // Ưu tiên Gemini nếu có key. Nếu Google từ chối IP Cloudflare vì định vị khu vực,
    // tự động chuyển sang Workers AI, không làm người dùng phải gửi lại câu hỏi.
    if (env.GEMINI_API_KEY) {
      const gemini = await callGemini(env.GEMINI_API_KEY, input);
      if (gemini.ok) return json({ reply: gemini.reply, model: GEMINI_MODEL, provider: "Gemini" });
      // Gemini có thể lỗi do khu vực, model, quota hoặc định dạng API.
      // Nếu có Workers AI binding thì thử dự phòng với mọi lỗi Gemini.
      if (!gemini.ok) {
        console.error("Gemini failed; trying Workers AI:", gemini.status, gemini.error);
      }
    }

    if (env.AI && typeof env.AI.run === "function") {
      const messages = [
        { role: "system", content: SYSTEM + (context ? "\\n\\nThông tin hồ sơ và nhật ký hiện tại: " + context : "") },
        ...history.map(x => ({
          role: x.role === "assistant" ? "assistant" : "user",
          content: String(x.text || "").slice(0, 2500)
        })),
        { role: "user", content: message }
      ];
      try {
        const result = await env.AI.run(CF_MODEL, {
          messages,
          max_tokens: 900,
          temperature: 0.5,
          chat_template_kwargs: { enable_thinking: false }
        });
        const reply = typeof result === "string"
          ? result
          : (result?.response ||
             result?.output_text ||
             result?.choices?.[0]?.message?.content ||
             result?.result?.response ||
             "");
        if (!reply) return json({ error: "Workers AI không trả về nội dung. Kết quả: " + JSON.stringify(result).slice(0, 700) }, 502);
        return json({ reply, model: CF_MODEL, provider: "Cloudflare Workers AI" });
      } catch (aiError) {
        console.error("Workers AI failed:", aiError);
        return json({
          error: "Workers AI cũng gặp lỗi: " + (aiError?.message || "Unknown error") +
            (env.GEMINI_API_KEY ? " | Gemini: " + (gemini?.error || "không thành công") : "")
        }, 502);
      }
    }

    return json({
      error: env.GEMINI_API_KEY
        ? "Gemini đang từ chối vị trí IP máy chủ Cloudflare. Hãy bật Workers AI binding tên AI trong Cloudflare Pages để tự động dự phòng."
        : "Chưa có GEMINI_API_KEY hoặc Workers AI binding AI. Hãy cấu hình một trong hai dịch vụ."
    }, 503);
  } catch (e) {
    return json({ error: "Lỗi xử lý máy chủ: " + (e?.message || "Unknown") }, 500);
  }
}

async function callGemini(apiKey, input) {
  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        model: GEMINI_MODEL,
        input,
        system_instruction: SYSTEM,
        store: false,
        generation_config: { temperature: 0.5, max_output_tokens: 900 }
      })
    });
    const raw = await response.json();
    if (!response.ok) return { ok: false, status: response.status, error: raw.error?.message || "Gemini API trả về lỗi." };
    const reply = extractText(raw);
    return reply ? { ok: true, reply } : { ok: false, status: 502, error: "Gemini không trả về nội dung văn bản." };
  } catch (e) {
    return { ok: false, status: 502, error: e?.message || "Không gọi được Gemini." };
  }
}

function isLocationError(error, status) {
  return status === 400 && /user location is not supported|location.*not supported|unsupported location/i.test(String(error || ""));
}

function extractText(data) {
  if (typeof data.output_text === "string") return data.output_text;
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const texts = [];
  for (const step of steps) {
    if (step.type === "model_output" && Array.isArray(step.content)) {
      for (const part of step.content) if (part.type === "text" && part.text) texts.push(part.text);
    }
  }
  return texts.join("\n").trim();
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}