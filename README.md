# 零成本个人分享站（C 方案）

纯静态站点，不需要服务器。三块拼起来就够用：

## 当前状态

- 已上线地址：**https://share-house-8dt.pages.dev**（Cloudflare Pages，项目名 `share-house`）
- 项目名后缀 `-8dt` 是因为 `share-house` 已被别人占用，Cloudflare 自动加的
- 更新方式：改 `data/posts.js` → `python3 pack.py` → `wrangler pages deploy dist --project-name=share-house --branch=main`
- 尚未配置：giscus 讨论区（需 GitHub 仓库）、下载文件（需 Releases 或 R2）

| 部分 | 用什么 | 免费额度 |
| --- | --- | --- |
| 页面托管 | Cloudflare Pages | 无限静态请求、免费 SSL |
| 文件下载 | GitHub Releases 或 Cloudflare R2 | Releases 无出站费；R2 10 GB 存储 + 无出站费 |
| 讨论 | giscus（跑在你仓库的 Discussions 上） | 免费，但发言需登录 GitHub |

## 目录

```
my-site/
├── index.html       首页（分享列表）
├── downloads.html   全部文件
├── forum.html       讨论区
├── config.js        站点名 / 下载前缀 / giscus 配置
├── data/posts.js    所有内容都在这个文件里维护
└── assets/          样式与渲染脚本
```

## 本地预览

```bash
cd my-site
node serve.js          # 默认 8080，可写 node serve.js 8081 换端口
# 手机浏览器打开 http://127.0.0.1:8080
```

`serve.js` 带 keep-alive、gzip 和 ETag 缓存，同时监听 IPv4/IPv6。
用 `python3 -m http.server` 也能看，但那是 HTTP/1.0、每次请求都要重开连接，手机上首屏会明显慢一拍。

## 导航速度

三个页面是独立 HTML，点击导航等于一次完整页面加载。为了不让点击等一轮往返：

> 要发布上线？看 [DEPLOY.md](DEPLOY.md)，含手机可操作的分步清单。

- 服务端在 HTML 响应里带 `Link: <...>; rel=prefetch`，浏览器空闲时先把另外两页取回来；
- 页面里另加 `speculationrules`，Chromium 内核在点之前就能预渲染目标页。

首次打开仍要正常加载一次，之后切换应该几乎瞬开。如果还明显卡顿，问题在浏览器/WebView 层，
换一个浏览器打开同一地址对比即可确认。

## 部署（约 10 分钟）

1. **建仓库**：GitHub 新建公开仓库（例如 `mysite`），把 `my-site/` 里的内容传到仓库根目录。
2. **接 Pages**：Cloudflare 控制台 → Workers & Pages → Create → Pages → Connect to Git → 选仓库。
   - Framework preset：`None`
   - Build command：留空
   - Build output directory：`/`
   - 点 Deploy → 得到 `xxx.pages.dev` 域名。
3. **放文件**：仓库 → Releases → Draft a new release，把 zip 传成附件。然后在 `config.js` 填 `releaseBase`：

   ```js
   releaseBase: "https://github.com/你的名字/mysite/releases/download"
   ```

   再在 `posts.js` 里写 `path: "v1.0/工具名.zip"`。
   - 单文件超过 2 GB，或下载量大：改用 R2（需绑定支付方式，免费额度内不扣费），把 `path` 写成完整 `https://` 链接即可。
4. **开讨论**：仓库 Settings → General → Features 勾选 **Discussions**，新建一个 Announcement 类别的讨论。
   然后去 <https://giscus.app> 填仓库名，装 giscus App，复制 `repo` / `repoId` / `categoryId` 到 `config.js`。
5. **自定义域名（可选）**：Pages → Custom domains 添加域名，Cloudflare 托管 DNS 会自动配好证书。

## 必须知道的边界

- `*.pages.dev` 在国内访问不稳定，可能要靠代理或自备域名；要稳定国内访问只能回到有备案的服务器方案（A/B）。
- giscus 的「讨论」是**文章评论+讨论串**，没有版块、站内搜索、私信，不是贴吧式论坛。访客要用 GitHub 账号登录才能发言。
- 文件放在 GitHub Releases 时，国内下载速度较差；大文件建议 R2 + 自定义域名。
- 静态站没有上传接口。别人想投稿，让他开 Issue 或 PR，你审核后合并——这反而避开了被当免费网盘刷流量的风险。
- 软件分发注意版权与安全：放破解包、带毒包会被举报封号。
