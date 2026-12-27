// ===== 站点配置：改这一个文件就能换名字、换链接 =====
window.SITE = {
  name: "小乐的分享屋",
  tagline: "文件、软件与碎碎念，随便翻～",

  // 大文件走 GitHub Releases：这里填 Releases 的固定前缀
  // 之后 posts.js 里 file.path 写 "v1.0/tool.zip" 就会拼成完整下载地址
  releaseBase: "https://github.com/agranco/share-house/releases/download",

  // 评论服务地址（本站自己的 Worker + D1）。留空则讨论页只提示不加载。
  apiBase: "https://share-house.xiaole20000.workers.dev/api"
};
