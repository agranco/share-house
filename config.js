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

  // 「关于」页内容，一行一段
  about: [
    "我是小乐，一个还在学做网站的新手。",
    "这个站是我一点点折腾出来的：没有买服务器，也没花钱。页面放在 Cloudflare Pages 上，留言存在它的数据库里，大文件交给 GitHub。",
    "名字叫「分享站」，其实更像我的一个小窝——放点软件，记点琐事，偶尔收几个觉得不错的链接。内容不固定，想到什么就添什么，所以看起来可能有点杂。",
    "站上的东西大多来自原出处，我会尽量标清楚来源。如果哪一条侵犯了你的权益，在「留言」里说一声，我马上删。",
    "想聊天的话，留言不用注册，填个昵称就能说。"
  ]
};
