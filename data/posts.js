// ===== 所有内容都在这里维护，改完打包部署即可 =====
// type: "note" 碎碎念 / "file" 文件 / "link" 收藏链接
window.POSTS = [
  {
    id: "anime-republic",
    type: "note",
    title: "动漫共和国（安卓）",
    date: "2026-12-28",
    tags: ["影视", "安卓", "转载"],
    desc: "转载/推荐自 dongman.to。本站不提供安装包，也不提供任何片源，请从官网获取最新版（下面有链接）。"
  },
  {
    id: "dongman-official",
    type: "link",
    title: "动漫共和国 官网下载",
    date: "2026-12-28",
    tags: ["官网", "影视"],
    desc: "从官网下载：版本最新，也不经过本站。",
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
