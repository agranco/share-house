// Pages Function：/api/comments
// 同域名下提供评论读写，绑定 D1（见 wrangler.jsonc 的 d1_databases）

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function clean(v, max) {
  if (typeof v !== "string") return "";
  return v
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

async function ipHash(request) {
  const ip = request.headers.get("cf-connecting-ip") || "0.0.0.0";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|share-house"));
  return Array.from(new Uint8Array(buf))
    .slice(0, 8)
    .map(function (b) { return b.toString(16).padStart(2, "0"); })
    .join("");
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const path = clean(url.searchParams.get("path"), 200) || "/";
  try {
    const { results } = await context.env.DB.prepare(
      "SELECT id, name, content, created_at FROM comments WHERE path = ? ORDER BY id ASC LIMIT 300"
    )
      .bind(path)
      .all();
    return json({ ok: true, comments: results || [] });
  } catch (e) {
    return json({ ok: false, error: "数据库读取失败" }, 500);
  }
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch (e) {
    return json({ ok: false, error: "请求格式不对" }, 400);
  }

  // 蜜罐：真人看不到这一栏
  if (body.website) return json({ ok: false, error: "被拦下了" }, 400);

  const path = clean(body.path, 200) || "/";
  const name = clean(body.name, 24) || "匿名";
  const content = clean(body.content, 1000);
  if (!content) return json({ ok: false, error: "内容不能为空" }, 400);

  try {
    const hash = await ipHash(context.request);
    const now = Date.now();

    const recent = await context.env.DB.prepare(
      "SELECT COUNT(*) AS n FROM comments WHERE ip_hash = ? AND created_at > ?"
    )
      .bind(hash, now - 20000)
      .first();
    if (recent && recent.n > 0) {
      return json({ ok: false, error: "发得太快了，等 20 秒再来" }, 429);
    }

    await context.env.DB.prepare(
      "INSERT INTO comments (path, name, content, created_at, ip_hash) VALUES (?, ?, ?, ?, ?)"
    )
      .bind(path, name, content, now, hash)
      .run();

    return json({ ok: true });
  } catch (e) {
    return json({ ok: false, error: "数据库写入失败" }, 500);
  }
}
