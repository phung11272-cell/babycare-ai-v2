const MAX_PAYLOAD_BYTES = 700 * 1024;

export async function onRequestGet({ request, env }) {
  const keyHash = await getKeyHash(request);
  if (!keyHash) return json({ error: "Thiếu hoặc sai khóa đồng bộ." }, 401);
  if (!env.DB) return json({ error: "Chưa cấu hình D1 binding tên DB trên Cloudflare Pages." }, 503);

  try {
    const row = await env.DB.prepare(
      "SELECT data_json, updated_at FROM babycare_sync WHERE key_hash = ?"
    ).bind(keyHash).first();

    if (!row) return json({ found: false });
    let encrypted;
    try { encrypted = JSON.parse(row.data_json); }
    catch { return json({ error: "Dữ liệu Cloud bị lỗi định dạng." }, 500); }
    return json({ found: true, encrypted, updatedAt: row.updated_at });
  } catch (error) {
    console.error("BabyCare D1 read failed:", error);
    return json({ error: "Không đọc được cơ sở dữ liệu D1." }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  const keyHash = await getKeyHash(request);
  if (!keyHash) return json({ error: "Thiếu hoặc sai khóa đồng bộ." }, 401);
  if (!env.DB) return json({ error: "Chưa cấu hình D1 binding tên DB trên Cloudflare Pages." }, 503);

  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > MAX_PAYLOAD_BYTES) {
      return json({ error: "Dữ liệu vượt giới hạn 700 KB. Hãy giảm dung lượng ảnh/video trong album." }, 413);
    }

    const body = JSON.parse(raw);
    const encrypted = body?.encrypted;
    if (!encrypted || encrypted.algorithm !== "AES-GCM" ||
        typeof encrypted.iv !== "string" || typeof encrypted.ciphertext !== "string") {
      return json({ error: "Gói dữ liệu mã hóa không hợp lệ." }, 400);
    }

    const dataJson = JSON.stringify(encrypted);
    const updatedAt = new Date().toISOString();
    const expected = typeof body.expectedUpdatedAt === "string"
      ? body.expectedUpdatedAt
      : null;

    if (expected === null) {
      const result = await env.DB.prepare(
        "INSERT OR IGNORE INTO babycare_sync (key_hash, data_json, updated_at) VALUES (?, ?, ?)"
      ).bind(keyHash, dataJson, updatedAt).run();

      if (!result.meta?.changes) {
        const row = await env.DB.prepare(
          "SELECT updated_at FROM babycare_sync WHERE key_hash = ?"
        ).bind(keyHash).first();
        return json({ error: "Cloud đã có dữ liệu. Hãy tải dữ liệu Cloud trước khi cập nhật.", conflict: true, updatedAt: row?.updated_at || null }, 409);
      }
      return json({ ok: true, updatedAt });
    }

    const result = await env.DB.prepare(
      "UPDATE babycare_sync SET data_json = ?, updated_at = ? WHERE key_hash = ? AND updated_at = ?"
    ).bind(dataJson, updatedAt, keyHash, expected).run();

    if (!result.meta?.changes) {
      const row = await env.DB.prepare(
        "SELECT updated_at FROM babycare_sync WHERE key_hash = ?"
      ).bind(keyHash).first();
      return json({ error: "Cloud đã thay đổi trên thiết bị khác. Hãy tải dữ liệu Cloud trước; dữ liệu hiện tại chưa bị ghi đè.", conflict: true, updatedAt: row?.updated_at || null }, 409);
    }

    return json({ ok: true, updatedAt });
  } catch (error) {
    console.error("BabyCare D1 write failed:", error);
    return json({ error: "Không lưu được dữ liệu vào D1. Kiểm tra bảng babycare_sync đã được tạo chưa." }, 500);
  }
}

async function getKeyHash(request) {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+([a-f0-9]{64})$/i);
  if (!match) return null;
  const bytes = new TextEncoder().encode(match[1].toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
