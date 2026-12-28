// 本地预览服务器：node serve.js [端口]
// 比 python -m http.server 更接近真实托管：keep-alive、gzip、ETag 缓存、IPv4+IPv6 双栈
const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = __dirname;
const PORT = Number(process.argv[2] || process.env.PORT || 8080);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2"
};

function serve(req, res) {
  const started = Date.now();
  res.on("finish", function () {
    console.log(
      new Date().toISOString().slice(11, 23) +
      "  " + res.statusCode +
      "  " + req.method + " " + (req.url || "/") +
      "  " + (Date.now() - started) + "ms"
    );
  });

  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  } catch (e) {
    res.writeHead(400).end("bad request");
    return;
  }
  if (urlPath.endsWith("/")) urlPath += "index.html";

  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403).end("forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 " + urlPath);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    const etag = 'W/"' + stat.size.toString(16) + "-" + Math.floor(stat.mtimeMs).toString(16) + '"';
    const headers = {
      "Content-Type": type,
      ETag: etag,
      "Last-Modified": stat.mtime.toUTCString(),
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600",
      "X-Content-Type-Options": "nosniff"
    };

    // 空闲时让浏览器预先取走另外两页，点导航就不再等一轮往返
    if (ext === ".html") {
      headers.Link = ["index.html", "downloads.html", "forum.html"]
        .filter(function (n) { return "/" + n !== urlPath; })
        .map(function (n) { return "</" + n + ">; rel=prefetch"; })
        .join(", ");
    }

    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, headers).end();
      return;
    }

    let body = fs.readFileSync(filePath);
    const compressible = /^(text\/|application\/(json|javascript)|image\/svg\+xml)/.test(type);
    if (compressible && /\bgzip\b/.test(req.headers["accept-encoding"] || "") && body.length > 512) {
      body = zlib.gzipSync(body, { level: 6 });
      headers["Content-Encoding"] = "gzip";
      headers["Vary"] = "Accept-Encoding";
    }
    headers["Content-Length"] = body.length;
    res.writeHead(200, headers).end(req.method === "HEAD" ? undefined : body);
  });
}

const server = http.createServer(serve);
server.keepAliveTimeout = 5000;

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error("端口 " + PORT + " 已被占用，换个端口：node serve.js 8081");
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, "::", () => {
  console.log("小乐的分享站已启动 → http://127.0.0.1:" + PORT + "  （IPv4/IPv6 都收）");
});
