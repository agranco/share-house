// ===== 站点配置：改这一个文件就能换名字、换链接 =====
window.SITE = {
  name: "小乐的分享屋",
  tagline: "文件、软件与碎碎念，随便翻～",

  // 文件的下载前缀（GitHub Releases 形式）
  // 举例：https://github.com/yourname/mysite/releases/download
  // 填好后，posts.js 里 file.path 只写 "v1.0/tool.zip" 即可
  releaseBase: "",

  // 评论服务地址（本站自己的 Worker + D1）。留空则讨论页只提示不加载。
  apiBase: "https://share-house.xiaole20000.workers.dev/api"
};
