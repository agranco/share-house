(function () {
  var S = window.SITE || { name: "小乐的分享站" };
  var POSTS = window.POSTS || [];
  var FILES = window.FILES || [];
  var page = document.body.dataset.page || "index";
  var $ = function (s) { return document.querySelector(s); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // 绝对地址直接用；站内路径（以 / 开头）也用；其余拼 releaseBase
  function fileUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    if (path.charAt(0) === "/") return path;
    return (S.releaseBase || "").replace(/\/+$/, "") + "/" + path.replace(/^\/+/, "");
  }

  // 讨论串的键要统一：/forum 与 /forum.html 视为同一个页面
  function normPath(p) {
    var s = String(p || "/").replace(/\/+$/, "") || "/";
    if (s === "/index" || s === "/index.html") return "/";
    return s.replace(/\.html$/i, "").toLowerCase();
  }

  // ---- 公共头部 ----
  var suffix = { index: "分享", downloads: "下载", forum: "讨论", "404": "页面不存在" }[page];
  document.title = S.name + (suffix ? " · " + suffix : "");
  if ($("#brand")) $("#brand").textContent = S.name;
  if ($("#heroTitle")) $("#heroTitle").textContent = S.name;
  if ($("#heroTagline")) $("#heroTagline").textContent = S.tagline || "";
  Array.prototype.forEach.call(document.querySelectorAll("nav a"), function (a) {
    if (a.getAttribute("href") === page + ".html") a.classList.add("active");
  });

  // ---- 首页列表 ----
  if (page === "index" && $("#postList")) {
    var activeTag = "全部";

    function cardOf(p) {
        var tags = (p.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");
        var url = p.file ? fileUrl(p.file.path) : "";
        var dl = url
          ? '<a class="btn" href="' + esc(url) + '" rel="noopener" download>下载 ' + esc(p.file.name || "文件") + "</a>"
          : '<span class="btn" aria-disabled="true">文件待上传</span>';
        return '<article class="card">' +
            '<div class="card-hd"><h2>' + esc(p.title) + "</h2><time>" + esc(p.date || "") + "</time></div>" +
            '<p class="desc">' + esc(p.desc || "") + "</p>" +
            '<div class="tags">' + tags + "</div>" +
            '<div class="card-ft">' + dl +
              '<a class="btn btn-ghost" href="forum.html?p=' + encodeURIComponent(p.id) + '">去讨论</a>' +
            "</div>" +
          "</article>";
    }

    function renderList() {
      if (!POSTS.length) {
        $("#postList").innerHTML = '<div class="card"><p class="dim" style="margin:0">还没有内容，去 data/posts.js 加一条。</p></div>';
        return;
      }
      var list = activeTag === "全部"
        ? POSTS
        : POSTS.filter(function (p) { return (p.tags || []).indexOf(activeTag) >= 0; });
      $("#postList").innerHTML = list.length
        ? list.map(cardOf).join("")
        : '<div class="card"><p class="dim" style="margin:0">这个标签下还没有内容。</p></div>';
    }

    // 标签筛选
    var bar = $("#tagFilter");
    if (bar) {
      var tags = ["全部"];
      POSTS.forEach(function (p) {
        (p.tags || []).forEach(function (t) { if (tags.indexOf(t) < 0) tags.push(t); });
      });
      bar.innerHTML = tags.map(function (t) {
        return '<button type="button" data-tag="' + esc(t) + '"' + (t === "全部" ? ' class="on"' : "") + ">" + esc(t) + "</button>";
      }).join("");
      bar.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-tag]");
        if (!btn) return;
        activeTag = btn.getAttribute("data-tag");
        Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) {
          b.classList.toggle("on", b === btn);
        });
        renderList();
      });
    }

    renderList();
  }

  // ---- 下载页 ----
  if (page === "downloads" && $("#fileRows")) {
    if (!FILES.length) {
      $("#fileRows").innerHTML = '<tr><td colspan="3" class="dim">暂无文件。</td></tr>';
    } else {
      $("#fileRows").innerHTML = FILES.map(function (f) {
        var url = fileUrl(f.path);
        var cell = url
          ? '<a href="' + esc(url) + '" rel="noopener" download>' + esc(f.name) + "</a>"
          : esc(f.name) + ' <span class="dim">（待上传）</span>';
        return "<tr><td>" + cell + "</td><td>" + esc(f.size || "—") + "</td><td>" + esc(f.from || "") + "</td></tr>";
      }).join("");
    }
  }

  // ---- 讨论区（自建评论，免登录）----
  function fmtTime(ts) {
    try {
      return new Date(ts).toLocaleString("zh-CN", { hour12: false });
    } catch (e) {
      return "";
    }
  }

  function mountComments() {
    var app = $("#commentApp");
    if (!app) return;

    var api = (S.apiBase || "/api").replace(/\/+$/, "");
    var form = $("#commentForm");
    var list = $("#commentList");
    var msg = $("#commentMsg");
    // 整页一个讨论主题（不吃 #锚点，避免每篇文章各开一个孤立话题）
    // ?p=<id> 时就是「这篇文章的讨论串」，与论坛总页互不干扰
    var key = normPath(location.pathname) + location.search;
    var sending = false;

    // 文章讨论串的标题栏
    var topicId = new URLSearchParams(location.search).get("p");
    var topicBar = $("#topicBar");
    if (topicId && topicBar) {
      var post = null;
      POSTS.forEach(function (p) { if (p.id === topicId) post = p; });
      topicBar.hidden = false;
      topicBar.innerHTML = "<span>正在讨论：" + esc(post ? post.title : topicId) + "</span>" +
        '<a href="forum.html">看全部讨论 →</a>';
    }

    function setMsg(text, bad) {
      if (!msg) return;
      msg.textContent = text || "";
      msg.className = bad ? "bad" : "dim";
    }

    function render(items) {
      if (!items.length) {
        list.innerHTML = '<p class="dim">还没有人留言，来当第一个吧。</p>';
        return;
      }
      list.innerHTML = items.map(function (c) {
        return '<div class="comment">' +
            '<div class="comment-hd"><b>' + esc(c.name || "匿名") + "</b><time>" + esc(fmtTime(c.created_at)) + "</time></div>" +
            '<div class="comment-body">' + esc(c.content).replace(/\n/g, "<br>") + "</div>" +
          "</div>";
      }).join("");
    }

    function load() {
      fetch(api + "/comments?path=" + encodeURIComponent(key), { headers: { Accept: "application/json" } })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.ok) { render(d.comments || []); setMsg(""); }
          else { setMsg((d && d.error) || "加载失败", true); }
        })
        .catch(function () { setMsg("评论服务暂时连不上", true); });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (sending) return;

        var nameEl = $("#cName");
        var contentEl = $("#cContent");
        var trapEl = $("#cTrap");
        var text = contentEl ? contentEl.value : "";
        if (!text.trim()) { setMsg("内容不能为空", true); return; }

        sending = true;
        setMsg("发布中…");
        fetch(api + "/comments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            path: key,
            name: nameEl ? nameEl.value : "",
            content: text,
            website: trapEl ? trapEl.value : ""
          })
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            sending = false;
            if (d && d.ok) {
              if (contentEl) contentEl.value = "";
              setMsg("已发布");
              load();
            } else {
              setMsg((d && d.error) || "发布失败", true);
            }
          })
          .catch(function () {
            sending = false;
            setMsg("网络出错，稍后再试", true);
          });
      });
    }

    load();
  }

  if (page === "forum") mountComments();
})();
