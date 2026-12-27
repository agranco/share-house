// ===== 所有内容都在这里维护，改完刷新即可 =====
// 新增一条：复制一个对象，改 id / 标题 / 描述 / 文件
window.POSTS = [
  {
    id: "hello",
    title: "开张第一帖",
    date: "2026-12-27",
    tags: ["公告"],
    desc: "这个站是纯静态的：页面托管在 Cloudflare Pages，文件放 GitHub Releases 或 R2，讨论区用 giscus。零服务器、零成本。",
    file: null
  },
  {
    id: "demo-tool",
    title: "示例：一个工具包",
    date: "2026-12-26",
    tags: ["软件", "Windows"],
    desc: "走 GitHub Releases 的下载链路（单文件最大 2 GB）。小文件也可以直接放站内 files/ 目录。",
    file: {
      name: "sample-tool.zip",
      size: "209 B",
      // 走 Releases：相对路径会拼上 config.js 的 releaseBase
      // 站内文件则写成以 / 开头的绝对路径，例如 "/files/xxx.zip"
      path: "v1.0/sample-tool.zip"
    }
  }
];

// 下载页从上面自动汇总，不用单独维护
window.FILES = window.POSTS
  .filter(function (p) { return p.file; })
  .map(function (p) {
    return {
      name: p.file.name,
      size: p.file.size,
      path: p.file.path,
      from: p.title
    };
  });
