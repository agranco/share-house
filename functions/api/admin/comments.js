// 管理员接口：/api/admin/comments
// GET    列出全部留言（需要 X-Admin-Token 头）
// DELETE 删除单条（?id=123）
// 口令来自 Pages 项目环境变量 ADMIN_TOKEN

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function authorized(context) {
  const expect = context.env.ADMIN_TOKEN;
  if (!expect) return { ok: false, status: 500, error: "服务端没有配置 ADMIN_TOKEN" };
  const got = context.request.headers.get("X-Admin-Token") || "";
  if (!safeEqual(got, expect)) return { ok: false, status: 401, error: "口令不对" };
  return { ok: true };
}

export async function onRequestGet(context) {
  const auth = authorized(context);
  if (!auth.ok) return json({ ok: false, error: auth.error }, auth.status);

  try {
    const { results } = await context.env.DB.prepare(
      "SELECT id, path, name, content, created_at FROM comments ORDER BY id DESC LIMIT 500"
    ).all();
    const rows = results || [];
    const total = await context.env.DB.prepare("SELECT COUNT(*) AS n FROM comments").first();
    return json({ ok: true, total: (total && total.n) || rows.length, comments: rows });
  } catch (e) {
    return json({ ok: false, error: "数据库读取失败" }, 500);
  }
}

export async function onRequestDelete(context) {
  const auth = authorized(context);
  if (!auth.ok) return json({ ok: false, error: auth.error }, auth.status);

  const id = Number(new URL(context.request.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return json({ ok: false, error: "id 不对" }, 400);

  try {
    const res = await context.env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(id).run();
    const changed = (res.meta && res.meta.changes) || 0;
    return json({ ok: true, deleted: changed });
  } catch (e) {
    return json({ ok: false, error: "删除失败" }, 500);
  }
}
