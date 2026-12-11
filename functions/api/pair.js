const CODE_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "Chưa cấu hình D1 binding DB." }, 503);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const windowStart = new Date(Date.now() - CODE_TTL_MS).toISOString();
  try {
    await env.DB.prepare("DELETE FROM babycare_pair_attempts WHERE window_start < ?").bind(windowStart).run();
    const attempts = await env.DB.prepare("SELECT attempts FROM babycare_pair_attempts WHERE ip = ?").bind(ip).first();
    if ((attempts?.attempts || 0) >= 10) return json({ error: "Quá nhiều lần thử. Hãy chờ 5 phút rồi thử lại." }, 429);
  } catch (error) {
    return json({ error: "Chưa tạo bảng giới hạn ghép nối trong D1." }, 503);
  }
  let body;
  try { body = await request.json(); } catch { return json({ error: "Yêu cầu không hợp lệ." }, 400); }

  if (body.action === "create") {
    const key = String(body.key || "").toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(key)) return json({ error: "Khóa đồng bộ không hợp lệ." }, 400);
    const code = await uniqueCode(env.DB);
    const now = Date.now();
    const expiresAt = new Date(now + CODE_TTL_MS).toISOString();
    const codeHash = await sha256(code);
    try {
      await env.DB.prepare("DELETE FROM babycare_pairing WHERE expires_at <= ? OR attempts >= ?").bind(new Date(now).toISOString(), MAX_ATTEMPTS).run();
      await env.DB.prepare("INSERT INTO babycare_pairing (code_hash, sync_key, expires_at, attempts, created_at) VALUES (?, ?, ?, 0, ?)").bind(codeHash, key, expiresAt, new Date(now).toISOString()).run();
      return json({ ok: true, code, expiresAt });
    } catch (error) {
      console.error("Pair code creation failed:", error);
      return json({ error: "Không tạo được mã. Kiểm tra bảng babycare_pairing trong D1." }, 500);
    }
  }

  if (body.action === "redeem") {
    try {
      await env.DB.prepare("INSERT INTO babycare_pair_attempts (ip, attempts, window_start) VALUES (?, 1, ?) ON CONFLICT(ip) DO UPDATE SET attempts = attempts + 1").bind(ip, new Date().toISOString()).run();
    } catch (error) { return json({ error: "Không ghi nhận được lượt thử ghép nối." }, 503); }
    const code = String(body.code || "");
    if (!/^\\d{6}$/.test(code)) return json({ error: "Mã phải gồm 6 chữ số." }, 400);
    const hash = await sha256(code);
    try {
      const row = await env.DB.prepare("SELECT code_hash, sync_key, expires_at, attempts FROM babycare_pairing WHERE code_hash = ?").bind(hash).first();
      if (!row) return json({ error: "Mã không đúng, đã dùng hoặc đã hết hạn." }, 404);
      if (Date.parse(row.expires_at) <= Date.now() || row.attempts >= MAX_ATTEMPTS) {
        await env.DB.prepare("DELETE FROM babycare_pairing WHERE code_hash = ?").bind(hash).run();
        return json({ error: "Mã đã hết hạn." }, 410);
      }
      const result = await env.DB.prepare("DELETE FROM babycare_pairing WHERE code_hash = ? AND attempts = ?").bind(hash, row.attempts).run();
      if (!result.meta?.changes) return json({ error: "Mã đã được sử dụng hoặc đang được dùng ở thiết bị khác." }, 409);
      return json({ ok: true, key: row.sync_key });
    } catch (error) {
      console.error("Pair code redemption failed:", error);
      return json({ error: "Không xác thực được mã. Kiểm tra bảng babycare_pairing trong D1." }, 500);
    }
  }
  return json({ error: "Thao tác không được hỗ trợ." }, 400);
}

async function uniqueCode(db) {
  for (let i = 0; i < 5; i++) {
    const bytes = crypto.getRandomValues(new Uint32Array(1));
    const code = String(bytes[0] % 1000000).padStart(6, "0");
    const exists = await db.prepare("SELECT code_hash FROM babycare_pairing WHERE code_hash = ?").bind(await sha256(code)).first();
    if (!exists) return code;
  }
  throw new Error("Could not allocate a unique pairing code.");
}
async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, private",
    "X-Content-Type-Options": "nosniff"
  }});
}
