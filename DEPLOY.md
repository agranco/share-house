# 部署与运维

已经部署好了，这份文档是**以后怎么改、怎么救**的说明。

## 现状

| 项 | 值 |
| --- | --- |
| 主站 | <https://share-house.xiaole20000.workers.dev> |
| 静态镜像 | <https://share-house-8dt.pages.dev> |
| GitHub 仓库 | <https://github.com/agranco/share-house> |
| Cloudflare 账号 | `Xiaole20000@gmail.com's Account`（id `8fb1c179...a86096`） |
| Workers 子域 | `xiaole20000` |
| D1 数据库 | `share-house-comments`（binding `DB`） |
| 登录状态 | `wrangler` 与 `gh` 都已在手机上授权 |

## 日常更新（最常见）

```bash
cd /root/workspace/my-site
python3 pack.py                 # 生成 dist/
wrangler deploy                 # 发布主站 + 评论 API
git add -A && git commit -m "更新内容" && git push
```

想同步镜像再跑：

```bash
wrangler pages deploy dist --project-name=share-house --branch=main
```

## 发新文件

```bash
gh release create v1.1 文件路径.zip --title "v1.1" --notes "更新说明"
```

然后 `data/posts.js` 里写 `path: "v1.1/文件路径.zip"`。

## 评论数据

```bash
# 看最近留言
wrangler d1 execute share-house-comments --remote --command "SELECT id,name,content,created_at FROM comments ORDER BY id DESC LIMIT 20"

# 删掉某条（把 id 换成实际值）
wrangler d1 execute share-house-comments --remote --command "DELETE FROM comments WHERE id = 5"

# 全清
wrangler d1 execute share-house-comments --remote --command "DELETE FROM comments"
```

## 授权失效了怎么办

- Cloudflare：`wrangler login`，浏览器点一次允许
- GitHub：`gh auth login --hostname github.com --git-protocol https --web`，把终端给的 8 位码填到 <https://github.com/login/device>

## 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 刚部署访问 404 | 边缘节点还在传播 | 等 30–60 秒再刷新 |
| 评论发不出去、提示限流 | 同 IP 20 秒一条 | 等 20 秒 |
| 讨论页一直「正在加载」 | `config.js` 的 `apiBase` 不对 | 检查是否为 Worker 域名 + `/api` |
| 下载 404 | `releaseBase` 或 `path` 拼错 | 手动打开拼出来的链接验一下 |
| 想换站点域名 | `wrangler.jsonc` 里的 `name` 改了要重新部署 | 改完 `wrangler deploy`，新地址是 `新名字.xiaole20000.workers.dev` |
