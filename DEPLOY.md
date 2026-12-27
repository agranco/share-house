# 部署上线（手机可操作版）

目标：把 `my-site/` 变成一个公网可访问的网址，比如 `https://share-house.pages.dev`。

前提：能注册账号、能联网。我这边实测本站网络可访问 GitHub（833ms）和 `pages.dev`（1.18s），但访问不了 `1.1.1.1`——**不要**去改 Cloudflare 的 DNS，也不要用 1.1.1.1 解析。

---

## 路线一：直传 zip（手机最省事，5 分钟）

不需要 Git、不需要写代码，只要在浏览器里传一个压缩包。

1. 在这台手机生成部署包：

   ```bash
   cd /root/workspace/my-site && python3 pack.py
   ```

   产物是 `/root/workspace/share-house.zip`（`index.html` 在压缩包根目录，符合 Pages 要求）。

2. 手机浏览器打开 <https://dash.cloudflare.com> → 登录/注册（免费）。
3. 左侧 **Compute** → **Workers & Pages**，或直接打开官方深链
   <https://dash.cloudflare.com/?to=/:account/workers-and-pages>
4. 点 **Create application** → **Get started** → 选 **Drag and drop your files**
   （2025 年后这个按钮取代了旧的 **Upload assets**，名字变了位置也变了）
5. 填项目名 `share-house`，把 `share-house.zip` 传上去。
   官方支持 zip 直传（单个文件上限 25 MiB、最多 1000 个文件，我们只有 9 个文件 8.4 KB）。
6. 点 **Deploy site**，拿到 `https://share-house.pages.dev`。

> 如果 **Create application** 里只看到 Workers、没有 Pages 入口，说明 Cloudflare 正在把新项目
> 引导到 **Workers Static Assets**。这不影响使用，改用命令行 `npx wrangler deploy` 即可，
> 只是网址会变成 `<项目名>.workers.dev`。
6. 完成，拿到 `https://share-house.pages.dev`。把这个链接发给谁，谁都能打开。

**之后改内容怎么更新**：改完 `data/posts.js` 重新 `python3 pack.py` → 回到 Pages 项目 → **Create new deployment** → 传新 zip。旧的部署会保留，出问题能回滚。

---

## 路线二：GitHub 仓库 + Pages 自动部署（有电脑更顺）

适合以后频繁更新、想留版本记录的人。手机上传整个文件夹比较麻烦，建议用电脑。

1. GitHub 新建 **Public** 仓库，例如 `share-house`（不勾 README）。
2. 把 `my-site/` 里的内容传到仓库根目录（**不要**传 `serve.js`、`pack.py`、`*.md`，它们是开发用的）。
3. Cloudflare → Workers & Pages → Create → Pages → **Connect to Git** → 授权并选该仓库。
4. 构建设置：
   - Framework preset：`None`
   - Build command：**留空**
   - Build output directory：`/`
5. Save and Deploy。之后每次 push，Cloudflare 自动重新发布。

---

## 可选：开通讨论区（giscus）

这一步必须有 GitHub 仓库（Discussions 就是数据存放处），跟站点怎么托管无关。

1. 仓库 → **Settings → General → Features** 勾选 **Discussions**。
2. 在 Discussions 里新建一个 **Announcement** 类别的讨论。
3. 打开 <https://giscus.app>，填仓库名，按提示安装 giscus App，生成配置。
4. 把四行参数抄进 `config.js`：

   ```js
   giscus: {
     repo: "你的用户名/share-house",
     repoId: "R_xxxxxx",
     category: "Announcements",
     categoryId: "DIC_xxxxxx"
   }
   ```

5. 重新打包并部署。没填之前，「讨论」页只会显示一条黄色提示，不会报错。

⚠️ 访客必须登录 GitHub 才能发言，国内用户大多没有 GitHub 账号——这是这个零成本方案最大的体验短板。

---

## 可选：挂文件下载

1. GitHub 仓库 → **Releases → Draft a new release**，把文件当附件传上去（单文件 < 2 GB）。
2. `config.js` 里填：

   ```js
   releaseBase: "https://github.com/你的用户名/share-house/releases/download"
   ```

3. `posts.js` 里写 `path: "v1.0/文件名.zip"`，下载按钮就会变成可点。
4. 单文件超过 2 GB 或下载量大 → 改用 Cloudflare R2（10 GB 免费存储、无出站费，但需绑定支付方式，免费额度内不扣钱），把 `path` 直接写成完整的 `https://` 链接。

---

## 部署后自检清单

- [ ] 打开首页，标题、站名是自己的
- [ ] 点「下载」「讨论」导航，页面能切换
- [ ] 分享条目显示正常，没有「文件待上传」的异常样式
- [ ] 手机和电脑两种尺寸下排版都不错
- [ ] 随便输一个不存在的地址，出现 404 页面
- [ ] 想在微信里分享预览好看 → 后续可补 `og:title` / `og:image` 标签

## 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 打开是 404 / 目录列表 | zip 里多了层文件夹 | 重新打包，确保 `index.html` 在压缩包根目录 |
| 页面样式全丢 | 大小写不一致（Linux 区分大小写） | 检查 `assets/` 引用与实际文件名 |
| 讨论区一直转圈 | giscus 参数没填对 | 回 giscus.app 复制完整 4 项 |
| 别人打不开 | `pages.dev` 被网络环境拦 | 换自定义域名（需自己买域名并接入 Cloudflare） |
