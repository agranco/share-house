(function () {
  var S = window.SITE || { name: "小乐的分享站" };
  var POSTS = window.POSTS || [];
  var FILES = window.FILES || [];
  var page = document.body.dataset.page || "index";
  var $ = function (s) { return document.querySelector(s); };

  var TYPES = {
    note: { label: "碎碎念", cls: "t-note" },
    file: { label: "文件", cls: "t-file" },
    link: { label: "收藏", cls: "t-link" }
  };
  var PAGE_TITLE = { index: "", resources: "资源分享", forum: "留言", changelog: "更新日志", about: "关于", "404": "页面不存在" };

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

  // 导航高亮：href 写的是不带后缀的相对地址（resources / forum …）
  function navName(href) {
    var s = String(href || "").replace(/[?#].*$/, "").replace(/\.html$/i, "").replace(/\/+$/, "");
    if (s === "" || s === "/" || s === "/index" || s === "index") return "index";
    return s.replace(/^.*\//, "");
  }

  function sortedPosts(filter) {
    var list = (filter || POSTS.slice()).filter(Boolean);
    return list.slice().sort(function (a, b) {
      var da = String(a.date || ""), db = String(b.date || "");
      if (da === db) return String(b.id).localeCompare(String(a.id));
      return da < db ? 1 : -1;
    });
  }

  function badge(p) {
    // 普通随笔不挂标签，只给文件/链接这两类显示类型
    if (p.type !== "file" && p.type !== "link") return "";
    var t = TYPES[p.type];
    return t ? '<span class="badge ' + t.cls + '">' + t.label + "</span>" : "";
  }

  function actionOf(p) {
    if (p.type === "file" && p.file) {
      var url = fileUrl(p.file.path);
      return url
        ? '<a class="btn" href="' + esc(url) + '" rel="noopener" download>下载 ' + esc(p.file.name || "文件") + "</a>"
        : '<span class="btn" aria-disabled="true">文件待上传</span>';
    }
    if (p.type === "link" && p.url) {
      return '<a class="btn" href="' + esc(p.url) + '" rel="noopener" target="_blank">打开链接</a>';
    }
    return "";
  }

  function cardOf(p) {
    var tags = (p.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");
    var act = actionOf(p);
    return '<article class="card">' +
        '<div class="card-hd"><h2>' + badge(p) + esc(p.title) + "</h2><time>" + esc(p.date || "") + "</time></div>" +
        '<p class="desc">' + esc(p.desc || "") + "</p>" +
        (tags ? '<div class="tags">' + tags + "</div>" : "") +
        (act ? '<div class="card-ft">' + act + "</div>" : "") +
      "</article>";
  }

  // ---- 公共头部 ----
  document.title = S.name + (PAGE_TITLE[page] ? " · " + PAGE_TITLE[page] : "");
  if ($("#brand")) $("#brand").textContent = S.name;
  // 只有首页的大标题用站名，其他页的标题各自写死
  if (page === "index" && $("#heroTitle")) $("#heroTitle").textContent = S.name;
  if ($("#heroTagline")) $("#heroTagline").textContent = S.tagline || "";
  if ($("#heroIntro")) $("#heroIntro").textContent = S.intro || "";
  Array.prototype.forEach.call(document.querySelectorAll("nav a"), function (a) {
    if (navName(a.getAttribute("href")) === page) a.classList.add("active");
  });

  // ---- 首页：最近更新 ----
  if (page === "index" && $("#feed")) {
    var latest = sortedPosts().slice(0, 8);
    $("#feed").innerHTML = latest.length
      ? latest.map(cardOf).join("")
      : '<div class="card"><p class="dim" style="margin:0">还没有内容，去 data/posts.js 加一条。</p></div>';
  }

  // ---- 碎碎念 ----
  if (page === "notes" && $("#noteList")) {
    var notes = sortedPosts(POSTS.filter(function (p) { return p.type === "note"; }));
    $("#noteList").innerHTML = notes.length
      ? notes.map(cardOf).join("")
      : '<div class="card"><p class="dim" style="margin:0">还没写过东西。</p></div>';
  }

  // ---- 资源分享 ----
  if ((page === "resources" || page === "downloads") && $("#fileRows")) {
    if (!FILES.length) {
      $("#fileRows").innerHTML =
        '<tr><td colspan="3" class="dim">暂时没有直接下载的文件。资源都以官网或原链接形式放在首页更新流里。</td></tr>';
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

  // ---- 关于 ----
  if (page === "about" && $("#aboutBody")) {
    var paras = S.about || [];
    $("#aboutBody").innerHTML = paras.length
      ? paras.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("")
      : '<p class="dim">还没写自我介绍。</p>';
  }

  // ---- 更新日志 ----
  if (page === "changelog" && $("#changelogList")) {
    var log = window.CHANGELOG || [];
    $("#changelogList").innerHTML = log.length
      ? log.map(function (entry) {
          return '<div class="log-entry">' +
              '<div class="log-date">' + esc(entry.date) + "</div>" +
              '<ul class="log-items">' +
                (entry.items || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") +
              "</ul>" +
            "</div>";
        }).join("")
      : '<p class="dim">还没有记录。</p>';
  }

  // ---- 留言区（免登录）----
  function fmtTime(ts) {
    try { return new Date(ts).toLocaleString("zh-CN", { hour12: false }); } catch (e) { return ""; }
  }

  function mountComments() {
    var app = $("#commentApp");
    if (!app) return;

    var api = (S.apiBase || "/api").replace(/\/+$/, "");
    var form = $("#commentForm");
    var list = $("#commentList");
    var msg = $("#commentMsg");
    var key = normPath(location.pathname) + location.search;
    var sending = false;
    var tsToken = "";
    var tsWidgetId = null;

    // ---- Turnstile 人机验证（脚本加载失败不影响发留言，只是限流更严）----
    if (S.turnstileSiteKey && $("#turnstileBox")) {
      var tsScript = document.createElement("script");
      tsScript.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      tsScript.async = true;
      tsScript.defer = true;
      tsScript.onload = function () {
        try {
          tsWidgetId = window.turnstile.render("#turnstileBox", {
            sitekey: S.turnstileSiteKey,
            theme: "light",
            size: "flexible",
            callback: function (t) { tsToken = t; },
            "expired-callback": function () { tsToken = ""; },
            "error-callback": function () { tsToken = ""; }
          });
        } catch (e) {}
      };
      document.head.appendChild(tsScript);
    }

    function resetTurnstile() {
      tsToken = "";
      if (tsWidgetId !== null && window.turnstile) {
        try { window.turnstile.reset(tsWidgetId); } catch (e) {}
      }
    }

    var topicId = new URLSearchParams(location.search).get("p");
    var topicBar = $("#topicBar");
    if (topicId && topicBar) {
      var post = null;
      POSTS.forEach(function (p) { if (p.id === topicId) post = p; });
      topicBar.hidden = false;
      topicBar.innerHTML = "<span>正在讨论：" + esc(post ? post.title : topicId) + "</span>" +
        '<a href="forum.html">看全部 →</a>';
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
            website: trapEl ? trapEl.value : "",
            turnstileToken: tsToken
          })
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            sending = false;
            if (d && d.ok) {
              if (contentEl) contentEl.value = "";
              setMsg("已发布");
              resetTurnstile();
              load();
            } else {
              setMsg((d && d.error) || "发布失败", true);
              resetTurnstile();
            }
          })
          .catch(function () { sending = false; setMsg("网络出错，稍后再试", true); });
      });
    }

    load();
  }

  if (page === "forum") mountComments();
})();
