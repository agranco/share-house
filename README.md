# 小乐的分享屋

个人分享站：发布图文分享、挂文件下载、免登录留言。全站静态托管 + 一个轻量评论 API，零服务器运维。

## 线上地址

| 用途 | 地址 |
| --- | --- |
| 主站（含评论） | <https://share-house.xiaole20000.workers.dev> |
| 静态镜像（旧链接） | <https://share-house-8dt.pages.dev> |
| 源码仓库 | <https://github.com/agranco/share-house> |
| 文件下载 | GitHub Releases（`config.js` 里的 `releaseBase`） |
| 评论数据 | Cloudflare D1，数据库 `share-house-comments` |

## 架构

```
浏览器
  ├─ GET /             → Workers Static Assets（dist/ 里的静态文件）
  ├─ GET /api/comments → Worker + D1（读评论）
  └─ POST /api/comments→ Worker + D1（写评论，带限流）
文件下载 → GitHub Releases（大文件） 或 站内 files/（≤25 MB）
```

- 评论**免登录**：填昵称即可，蜜罐字段拦机器人，同一 IP 20 秒内只能发一条
- 评论按页面路径分组，`/forum.html` 是一个讨论区
- 站点不需要数据库以外的任何后端

## 本地开发

```bash
cd my-site
node serve.js                 # 本地预览 http://127.0.0.1:8080
python3 pack.py               # 生成 dist/ 和 share-house.zip
wrangler dev                  # 本地跑 Worker + 静态资源（含 /api）
```

## 发布（改完内容后）

```bash
python3 pack.py                                        # 重新生成 dist/
wrangler deploy                                        # 主站 + 评论 API
git add -A && git commit -m "更新内容" && git push      # 存档
wrangler pages deploy dist --project-name=share-house --branch=main   # 可选：同步镜像
```

## 怎么加内容

只改 `data/posts.js`：

```js
{
  id: "abc",                  // 唯一 id
  title: "标题",
  date: "2026-12-27",
  tags: ["软件"],
  desc: "一两句描述",
  file: { name: "tool.zip", size: "12 MB", path: "v1.0/tool.zip" }
  // path 走 Releases 就写版本/文件名；站内文件写 "/files/xxx.zip"
  // file 设成 null 就是纯图文分享
}
```

## 怎么发大文件

```bash
gh release create v1.1 /path/to/big-file.zip --title "v1.1" --notes "更新说明"
```

然后把 `file.path` 写成 `v1.1/big-file.zip`。单文件上限 2 GB；下载量大或更大体积时再考虑 R2。

## 目录

```
my-site/
├── index.html downloads.html forum.html 404.html   页面
├── config.js          站名 / 下载前缀 / 评论地址
├── data/posts.js      所有内容都在这里
├── assets/            样式和渲染脚本
├── files/             站内小文件（会被打进 dist/）
├── worker/index.js    评论 API
├── wrangler.jsonc     Workers + D1 配置
├── schema.sql         评论表结构
├── pack.py            生成 dist/ 与 zip
└── serve.js           本地预览服务器
```

## 必须知道的边界

- **文件不经过本站**：下载直接走 GitHub Releases，国内速度一般（实测 1.8 秒拿到 209 B，大文件会更依赖线路）
- **评论没有后台管理界面**：删评论目前只能改数据库，需要的话我可以补一个带口令的删除入口
- **没有防刷的图形验证**：只有蜜罐 + 20 秒限流，被恶意刷时可能需要加 Cloudflare Turnstile
- `*.workers.dev` 与 `*.pages.dev` 在国内都可能被网络环境干扰；要稳定访问需自备域名
- 上传功能依然是「我自己发」：访客不能直接上传，避免被当网盘
