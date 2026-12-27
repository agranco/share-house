(function () {
  var TOKEN_KEY = "share-house-admin-token";
  var $ = function (s) { return document.querySelector(s); };

  var tokenInput = $("#token");
  var listEl = $("#adminList");
  var msgEl = $("#adminMsg");
  var statEl = $("#adminStat");
  var form = $("#tokenForm");
  var refreshBtn = $("#refreshBtn");
  var token = "";
  try { token = localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { token = ""; }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fmt(ts) {
    try { return new Date(ts).toLocaleString("zh-CN", { hour12: false }); } catch (e) { return ""; }
  }

  function setMsg(text, bad) {
    if (!msgEl) return;
    msgEl.textContent = text || "";
    msgEl.className = bad ? "bad" : "dim";
  }

  function decide(text, good) {
    if (!statEl) return;
    statEl.textContent = text;
    statEl.className = good ? "dim" : "bad";
  }

  function api(path, options) {
    var opt = options || {};
    opt.headers = Object.assign({ "X-Admin-Token": token }, opt.headers || {});
    return fetch(path, opt).then(function (r) { return r.json(); });
  }

  function render(rows) {
    if (!rows.length) {
      listEl.innerHTML = '<p class="dim">还没有任何留言。</p>';
      return;
    }
    listEl.innerHTML = rows.map(function (c) {
      return '<div class="comment">' +
          '<div class="comment-hd"><b>' + esc(c.name || "匿名") + "</b><time>" + esc(fmt(c.created_at)) + "</time></div>" +
          '<div class="comment-body">' + esc(c.content).replace(/\n/g, "<br>") + "</div>" +
          '<div class="admin-row"><span class="path">' + esc(c.path) + "</span>" +
            '<button class="btn btn-ghost del" type="button" data-id="' + c.id + '">删除</button></div>' +
        "</div>";
    }).join("");
  }

  function load() {
    if (!token) { decide("先填口令", false); return; }
    decide("加载中…", true);
    api("/api/admin/comments")
      .then(function (d) {
        if (!d || !d.ok) { decide((d && d.error) || "加载失败", false); setMsg("", false); return; }
        setMsg("口令有效", false);
        decide("共 " + d.total + " 条，显示最近 " + d.comments.length + " 条");
        render(d.comments || []);
      })
      .catch(function () { decide("连不上服务", false); });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      token = (tokenInput && tokenInput.value || "").trim();
      try { localStorage.setItem(TOKEN_KEY, token); } catch (err) {}
      load();
    });
  }

  if (refreshBtn) refreshBtn.addEventListener("click", load);

  if (listEl) {
    listEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button.del");
      if (!btn) return;
      var id = btn.getAttribute("data-id");
      if (!window.confirm("确定删除这条留言吗？删了就没了。")) return;
      btn.disabled = true;
      api("/api/admin/comments?id=" + encodeURIComponent(id), { method: "DELETE" })
        .then(function (d) {
          if (d && d.ok) { setMsg("已删除 " + d.deleted + " 条", false); load(); }
          else { btn.disabled = false; decide((d && d.error) || "删除失败", false); }
        })
        .catch(function () { btn.disabled = false; decide("删除请求失败", false); });
    });
  }

  if (token) load(); else decide("等待口令…", true);
})();
