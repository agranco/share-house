// ===== 所有内容都在这里维护，改完打包部署即可 =====
// type: "note" 碎碎念 / "file" 文件 / "link" 收藏链接
window.POSTS = [
  {
    id: "anime-republic",
    type: "file",
    title: "动漫共和国 1.0.0（安卓）",
    date: "2026-12-28",
    tags: ["影视", "安卓", "转载"],
    desc: "转载自 dongman.to，本站只做分享整合，不提供任何片源。安装包的版权与内容由原站负责，建议优先用下面的官网链接获取最新版。",
    file: {
      name: "anime-republic-1.0.0.apk",
      size: "109 MB",
      // 走 GitHub Releases：版本号/文件名
      path: "v1.1/anime-republic-1.0.0.apk"
    }
  },
  {
    id: "dongman-official",
    type: "link",
    title: "动漫共和国 官网",
    date: "2026-12-28",
    tags: ["官网", "影视"],
    desc: "更推荐从这里下载：版本最新，也不经过本站。",
    url: "https://www.dongman.to/"
  },
  {
    id: "hello",
    type: "note",
    title: "开张",
    date: "2026-12-28",
    tags: ["公告"],
    desc: "这里放我分享的软件，和随手记的一点东西。慢慢长。"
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
