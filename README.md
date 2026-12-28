# 小乐的分享站

个人分享站：发布图文分享、挂文件下载、免登录留言。纯静态托管 + 一个轻量评论函数，零服务器运维。

## 线上地址

| 用途 | 地址 |
| --- | --- |
| 主站（含评论） | <https://share-house-8dt.pages.dev> |
| 源码仓库 | <https://github.com/agranco/share-house> |
| 文件下载 | GitHub Releases（`config.js` 里的 `releaseBase`） |
| 评论数据 | Cloudflare D1，数据库 `share-house-comments` |
| 评论后台 | <https://share-house-8dt.pages.dev/admin.html>（要口令，见 `DEPLOY.md`） |

> 早先部署过一份 `share-house.xiaole20000.workers.dev`，但 `workers.dev` 在国内被 **DNS 污染**
> （解析到 199.59.149.205，Tumblr 的地址），所以主站改到 `pages.dev`，评论也迁到同域名的 Pages Functions。

## 架构

```
浏览器
  ├─ GET /                 → Pages 静态资源（dist/）
  ├─ GET /api/comments     → Pages Functions + D1（读评论）
  ├─ POST /api/comments    → Pages Functions + D1（写评论，带限流）
  └─ 下载 /files/xxx       → 静态文件（≤25 MB）
     下载 Releases         → 直接跳 GitHub（单文件 ≤2 GB）
```

- 评论**免登录**：填昵称即可；蜜罐字段拦机器人，同 IP 20 秒一条
- 每条分享有自己的讨论串：`forum.html?p=<id>`；`forum.html` 是总讨论区
- 首页支持标签筛选

## 本地开发

```bash
cd my-site
node serve.js                 # 静态预览 http://127.0.0.1:8080（没有评论 API）
wrangler pages dev dist       # 带 Functions 和 D1 的完整本地环境
python3 pack.py               # 生成 dist/ 和 share-house.zip
```

## 发布（改完内容后）

```bash
python3 pack.py
wrangler pages deploy dist --project-name=share-house --branch=main
git add -A && git commit -m "更新内容" && git push
```

## 怎么加内容

只改 `data/posts.js`：

```js
{
  id: "abc",                  // 唯一 id，也是讨论串 ?p=abc
  title: "标题",
  date: "2026-12-27",
  tags: ["软件"],
  desc: "一两句描述",
  file: { name: "tool.zip", size: "12 MB", path: "v1.0/tool.zip" }
  // path 走 Releases 写 版本/文件名；站内文件写 "/files/xxx.zip"
  // file 设为 null 就是纯图文分享
}
```

## 怎么发大文件

```bash
gh release create v1.1 /path/to/big-file.zip --title "v1.1" --notes "更新说明"
```

然后 `file.path` 写 `v1.1/big-file.zip`。单文件上限 2 GB。

## 目录

```
my-site/
├── index.html      首页：简介 + 最近更新
├── resources.html  资源分享（type: "file"）；旧 downloads.html 会自动跳转
├── forum.html      留言（免登录评论）
├── changelog.html  更新日志（数据在 data/changelog.js）
├── about.html      关于我（内容在 config.js 的 about）
├── glossary.html   术语表（渲染 GLOSSARY.md）
├── 404.html        找不到页面
├── config.js          站名 / 下载前缀 / 评论地址
├── data/posts.js      所有内容都在这里
├── data/changelog.js  更新日志条目
├── assets/            样式和渲染脚本
├── files/             站内小文件（会打进 dist/）
├── functions/api/comments.js   评论 API（Pages Functions）
├── wrangler.jsonc     Pages + D1 配置
├── schema.sql         评论表结构
├── pack.py            生成 dist/ 与 zip
└── serve.js           本地静态预览
```

## 必须知道的边界

- **下载不经过本站**：大文件直接跳 GitHub，速度看线路
- **评论没有后台**：删留言要跑 SQL（命令见 `DEPLOY.md`）
- **没有图形验证码**：只有蜜罐 + 限流，被恶意刷时得加 Turnstile
- `pages.dev` 在国内也可能时快时慢，要稳定访问最终得自备域名
- 访客不能上传文件：内容由你自己发布
