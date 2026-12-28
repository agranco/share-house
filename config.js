// ===== 站点配置：改这一个文件就能换名字、换链接 =====
window.SITE = {
  name: "小乐的分享站",
  tagline: "一个还在长的小窝",
  intro: "这里放我随手记的东西、想分享的文件、偶尔收藏的链接。想到什么写什么，没有固定主题。",

  // 大文件走 GitHub Releases：这里填 Releases 的固定前缀
  // 之后 posts.js 里 file.path 写 "v1.0/tool.zip" 就会拼成完整下载地址
  releaseBase: "https://github.com/agranco/share-house/releases/download",

  // 评论服务地址。留空 = 用同源 /api（Pages Functions + D1）
  apiBase: "",

  // Cloudflare Turnstile 人机验证的 sitekey（公开的，可以进仓库）
  // 留空则完全不渲染验证框，只靠蜜罐 + 限流
  turnstileSiteKey: "0x4AAAAAAHFO6SkRCLbTDSCI",

  // 「关于」页内容，支持空行分段
  about: [
    "我是小乐。",
    "这个站是自己瞎折腾出来的，用 Cloudflare Pages 托管，静态页面 + 一点函数，不花钱。",
    "想放什么就放什么：碎碎念、文件、链接，以后可能还有别的。",
    "想聊天就在「留言」里说，不用注册。"
  ]
};
