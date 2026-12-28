// ===== 所有内容都在这里维护，改完打包部署即可 =====
// type: "note" 碎碎念 / "file" 文件 / "link" 收藏链接
// 新增一条：复制一个对象，改 id / type / 标题 / 日期 / 描述
window.POSTS = [
  {
    id: "anime-republic",
    type: "file",
    title: "动漫共和国 1.0.0（安卓）",
    date: "2026-12-28",
    tags: ["影视", "安卓"],
    desc: "看动漫/影视的安卓 App，约 109 MB。下载后需要允许「安装未知来源应用」再装。",
    file: {
      name: "anime-republic-1.0.0.apk",
      size: "109 MB",
      // 走 GitHub Releases：版本号/文件名
      path: "v1.1/anime-republic-1.0.0.apk"
    }
  },
  {
    id: "hello",
    type: "note",
    title: "开张",
    date: "2026-12-28",
    tags: ["公告"],
    desc: "这个站终于能打开了。以后随手记点东西、放点软件，慢慢长。"
  },
  {
    id: "demo-link",
    type: "link",
    title: "Cloudflare Pages 文档",
    date: "2026-12-26",
    tags: ["收藏"],
    desc: "这个站就是用它托管的，免费的。（示例条目，可删）",
    url: "https://developers.cloudflare.com/pages/"
  }
];

// 下载页从上面自动汇总，不用单独维护
window.FILES = window.POSTS
  .filter(function (p) { return p.type === "file" && p.file; })
  .map(function (p) {
    return {
      name: p.file.name,
      size: p.file.size,
      path: p.file.path,
      from: p.title
    };
  });
