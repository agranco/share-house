# 维护清单

不用天天看，照着做就行。每项都写了「为什么」和「怎么做」。

## 每月一次（约 5 分钟）

| 事项 | 为什么 | 怎么做 |
| --- | --- | --- |
| 看 Cloudflare 用量 | 免费额度用完会停服 | 控制台 → Workers & Pages → 看请求数；D1 → 看读写行数（免费 500 万行/天） |
| 看留言有没有垃圾 | 蜜罐+验证能挡大部分，但挡不住人工 | 打开 `/admin.html`，输口令，翻一遍，顺手删 |
| 确认站点能开 | 万一证书或部署出问题 | 手机开一次首页 + 留言页 |

## 每季度一次

| 事项 | 为什么 | 怎么做 |
| --- | --- | --- |
| 换管理员口令 | 口令在聊天记录里出现过 | `printf '%s' "新口令" \| wrangler pages secret put ADMIN_TOKEN --project-name=share-house` 然后重新部署 |
| 导出留言备份 | D1 删了没法恢复 | `wrangler d1 execute share-house-comments --remote --command "SELECT * FROM comments"` 把输出存下来 |
| 检查 Turnstile 域名 | 换过域名的话验证会失效 | 控制台 → Turnstile → 组件 → 看 Domains 是否包含当前域名 |

## 加内容流程（平时最常用）

```bash
cd /root/workspace/my-site
# 1. 改 data/posts.js（加一条碎碎念/文件/链接）
python3 pack.py
wrangler pages deploy dist --project-name=share-house --branch=main
git add -A && git commit -m "更新内容" && git push
```

发新文件：

```bash
gh release create v1.2 文件路径.zip --title "v1.2" --notes "更新说明"
# 然后 data/posts.js 里写 path: "v1.2/文件路径.zip"
```

## 出问题怎么办

| 现象 | 先看什么 | 处理 |
| --- | --- | --- |
| 整站打不开 | 是不是只有自己网络的问题（换流量试） | `pages.dev` 在国内会时好时坏，属正常 |
| 页面 404 | 刚部署完？ | 等 30–60 秒再刷（边缘节点在同步） |
| 留言发不出 | 提示什么 | 「等 60 秒」= 限流；「人机验证没通过」= 刷新页面重试 |
| 校验一直失败 | Turnstile 域名白名单 | 去控制台把当前域名加进去 |
| 部署报错 | 看命令行最后几行 | 多数是网络问题，重试一次；连不上 Cloudflare 就等会儿 |
| 想回滚 | Cloudflare 保留历史部署 | 控制台 → Pages → 项目 → Deployments → 选旧的 → Rollback |

## 换域名时要做的事（买完域名后照这个走）

1. Cloudflare 加站点 → 抄两条 NS → 去注册商改 NS
2. Pages 项目 → Custom domains → 添加域名（证书会自动配）
3. Turnstile 组件 → Domains 里加新域名
4. 仓库里 `config.js` 的 `about` / README 里的地址说明改一下
5. 旧地址可以留着（两个都能开），或加 301 跳转

## 备份：真正丢不起的两样

1. **代码**：GitHub 仓库（已有）
2. **留言**：D1 里，定期导出（见上面「每季度」）

照片、文件这类大东西如果以后走 R2，也要记得单独备份——对象存储一样会丢。
