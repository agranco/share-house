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

// 向 Cloudflare 校验人机验证令牌
async function verifyTurnstile(secret, token, ip) {
  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token);
    if (ip && ip !== "0.0.0.0") form.set("remoteip", ip);
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form
    });
    const j = await r.json();
    return !!(j && j.success);
  } catch (e) {
    return false;
  }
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
    const ip = context.request.headers.get("cf-connecting-ip") || "0.0.0.0";
    const now = Date.now();

    // 人机验证：配了密钥且带了令牌就必须通过；没带令牌则把限流窗口拉长到 60 秒
    const secret = context.env.TURNSTILE_SECRET || "";
    const token = typeof body.turnstileToken === "string" ? body.turnstileToken.slice(0, 2048) : "";
    if (secret && token) {
      const human = await verifyTurnstile(secret, token, ip);
      if (!human) return json({ ok: false, error: "人机验证没通过，刷新页面再试" }, 400);
    }
    const windowMs = secret && !token ? 60000 : 20000;

    const hash = await ipHash(context.request);

    const recent = await context.env.DB.prepare(
      "SELECT COUNT(*) AS n FROM comments WHERE ip_hash = ? AND created_at > ?"
    )
      .bind(hash, now - windowMs)
      .first();
    if (recent && recent.n > 0) {
      return json({ ok: false, error: "发得太快了，等 " + windowMs / 1000 + " 秒再来" }, 429);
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
