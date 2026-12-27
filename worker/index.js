// 评论 API：GET /api/comments?path=/xxx   POST /api/comments
// 静态文件交给 env.ASSETS（wrangler.jsonc 里 run_worker_first 只拦截 /api/*）

const ALLOW_ORIGINS = [
  "https://share-house.xiaole20000.workers.dev",
  "https://share-house-8dt.pages.dev",
  "http://127.0.0.1:8080",
  "http://localhost:8080"
];

function cors(origin) {
  const ok = ALLOW_ORIGINS.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOW_ORIGINS[0],
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: Object.assign(
      { "Content-Type": "application/json; charset=utf-8" },
      cors(origin)
    )
  });
}

function clean(v, max) {
  if (typeof v !== "string") return "";
  return v
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

async function ipHash(req) {
  const ip = req.headers.get("cf-connecting-ip") || "0.0.0.0";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|share-house"));
  return Array.from(new Uint8Array(buf))
    .slice(0, 8)
    .map(function (b) { return b.toString(16).padStart(2, "0"); })
    .join("");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (url.pathname !== "/api/comments") {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Not found", { status: 404 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(origin) });
    }

    if (request.method === "GET") {
      const path = clean(url.searchParams.get("path"), 200) || "/";
      const { results } = await env.DB.prepare(
        "SELECT id, name, content, created_at FROM comments WHERE path = ? ORDER BY id ASC LIMIT 300"
      )
        .bind(path)
        .all();
      return json({ ok: true, comments: results || [] }, 200, origin);
    }

    if (request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return json({ ok: false, error: "请求格式不对" }, 400, origin);
      }

      // 蜜罐：真人看不到这一栏
      if (body.website) return json({ ok: false, error: "被拦下了" }, 400, origin);

      const path = clean(body.path, 200) || "/";
      const name = clean(body.name, 24) || "匿名";
      const content = clean(body.content, 1000);
      if (!content) return json({ ok: false, error: "内容不能为空" }, 400, origin);

      const hash = await ipHash(request);
      const now = Date.now();
      const recent = await env.DB.prepare(
        "SELECT COUNT(*) AS n FROM comments WHERE ip_hash = ? AND created_at > ?"
      )
        .bind(hash, now - 20000)
        .first();
      if (recent && recent.n > 0) {
        return json({ ok: false, error: "发得太快了，等 20 秒再来" }, 429, origin);
      }

      await env.DB.prepare(
        "INSERT INTO comments (path, name, content, created_at, ip_hash) VALUES (?, ?, ?, ?, ?)"
      )
        .bind(path, name, content, now, hash)
        .run();

      return json({ ok: true }, 200, origin);
    }

    return json({ ok: false, error: "不支持的方法" }, 405, origin);
  }
};
