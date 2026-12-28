// ===== 所有内容都在这里维护，改完打包部署即可 =====
// type: "note" 碎碎念 / "file" 文件 / "link" 收藏链接
// 新增一条：复制一个对象，改 id / type / 标题 / 日期 / 描述
window.POSTS = [
  {
    id: "hello",
    type: "note",
    title: "开张",
    date: "2026-12-28",
    tags: ["公告"],
    desc: "这个站终于能打开了。以后随手记点东西放这儿，慢慢长。"
  },
  {
    id: "demo-file",
    type: "file",
    title: "示例文件（待替换成你自己的）",
    date: "2026-12-27",
    tags: ["文件"],
    desc: "点下载能直接拿到文件。小文件放 files/ 目录，大文件走 GitHub Releases。",
    file: {
      name: "sample-tool.zip",
      size: "209 B",
      // 走 Releases 就写 "v1.0/xxx.zip"；站内文件写 "/files/xxx.zip"
      path: "v1.0/sample-tool.zip"
    }
  },
  {
    id: "demo-link",
    type: "link",
    title: "Cloudflare Pages 文档",
    date: "2026-12-26",
    tags: ["收藏"],
    desc: "这个站就是用它托管的，免费的。",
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
