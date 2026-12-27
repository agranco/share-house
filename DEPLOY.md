# 部署与运维

已经上线，这份文档记的是**以后怎么改、怎么救**。

## 现状

| 项 | 值 |
| --- | --- |
| 主站 | <https://share-house-8dt.pages.dev> |
| GitHub 仓库 | <https://github.com/agranco/share-house> |
| Cloudflare 账号 | `Xiaole20000@gmail.com's Account`（id `8fb1c179...a86096`） |
| Pages 项目 | `share-house`（url 后缀 `-8dt` 是因为重名） |
| 评论 API | Pages Functions `functions/api/comments.js` |
| D1 数据库 | `share-house-comments`（binding `DB`） |
| 登录状态 | `wrangler` 与 `gh` 都已在手机上授权 |

## 日常更新

```bash
cd /root/workspace/my-site
python3 pack.py
wrangler pages deploy dist --project-name=share-house --branch=main
git add -A && git commit -m "更新内容" && git push
```

## 发新文件

```bash
gh release create v1.1 文件路径.zip --title "v1.1" --notes "更新说明"
```

`data/posts.js` 里写 `path: "v1.1/文件路径.zip"`。

## 评论数据

### 用网页后台删（推荐）

打开 <https://share-house-8dt.pages.dev/admin.html>，输入口令即可看到全部留言并逐条删除。
这个页面没有入口链接，且带 `noindex`，不会被搜索引擎收录。

口令存在 Pages 环境变量 `ADMIN_TOKEN` 里，本地副本在 `.admin-token`（已在 `.gitignore` 中）。

换口令：

```bash
printf '%s' "新的口令" | wrangler pages secret put ADMIN_TOKEN --project-name=share-house
wrangler pages deploy dist --project-name=share-house --branch=main
```

旧页面上保存过的口令存在浏览器 localStorage 里，换完要重新输入。

### 用命令行删

```bash
# 最近 20 条
wrangler d1 execute share-house-comments --remote --command "SELECT id,name,content,created_at FROM comments ORDER BY id DESC LIMIT 20"

# 删某条
wrangler d1 execute share-house-comments --remote --command "DELETE FROM comments WHERE id = 5"

# 清空
wrangler d1 execute share-house-comments --remote --command "DELETE FROM comments"
```

## 授权失效

- Cloudflare：`wrangler login`
- GitHub：`gh auth login --hostname github.com --git-protocol https --web` → 把终端给的 8 位码填到 <https://github.com/login/device>

## 已知坑

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `workers.dev` 打不开 | 国内被 DNS 污染（解析到 199.59.149.205） | 已迁移到 `pages.dev`，别再回去用 |
| 刚部署访问 404 | 边缘节点传播中 | 等 30–60 秒 |
| 评论提示限流 | 同 IP 20 秒一条 | 等一会儿 |
| 讨论页一直「正在加载」 | `config.js` 的 `apiBase` 被填了错误地址 | 留空即同源 `/api` |
| 本地 `serve.js` 没有评论 | 纯静态服务器没有 Functions | 用 `wrangler pages dev dist` |
| 下载 404 | `releaseBase` 或 `path` 拼错 | 手动打开拼出的链接验证 |
