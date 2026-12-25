"use strict";
/* =====================================================================
   I&D Projects Knowledge Base — part of the Employee Portal.

   A place to keep what the team wants to remember: topics, each with
   articles. Everyone with Knowledge Base access reads; the founders,
   Operations and HR admins add, edit and remove topics and articles.

   The content is the "kb" section of ID-Projects-Data.json (shared/datafile.js),
   or this browser's own storage when config.js says storage "local".
   Every change re-reads the newest data, applies the one change and saves
   it, so two people editing at the same time do not overwrite each other.
   ===================================================================== */
var LANG = IDPortal.applyLang();
var UI = {
  portal: ["Employee Portal home", "דף הבית של פורטל העובדים"],
  kicker: ["Employee Portal · Knowledge Base", "פורטל העובדים · מאגר ידע"], title: ["Knowledge Base", "מאגר ידע"],
  search: ["Search the knowledge base", "חיפוש במאגר הידע"],
  homeH: ["What do you need to know?", "מה תרצו לדעת?"], homeSub: ["Pick a topic, or search above.", "בחרו נושא, או חפשו למעלה."],
  empty: ["Nothing here yet. Add the first topic to get started.", "עוד אין כאן כלום. הוסיפו נושא ראשון כדי להתחיל."],
  emptyTopic: ["No articles in this topic yet.", "אין עדיין מאמרים בנושא זה."],
  allTopics: ["All topics", "כל הנושאים"], prev: ["‹ Previous", "הקודם ›"], next: ["Next ›", "‹ הבא"], minRead: ["{n} min read", "{n} דק׳ קריאה"],
  clear: ["Clear the search", "ניקוי החיפוש"], updated: ["Last updated", "עודכן לאחרונה"],
  results1: ["1 result for", "תוצאה אחת עבור"], resultsN: ["{n} results for", "{n} תוצאות עבור"],
  none: ["No articles match. Try a different word, or <a href=\"#/\" data-clear>browse all topics</a>.", "לא נמצאו מאמרים. נסו מילה אחרת, או <a href=\"#/\" data-clear>עיינו בכל הנושאים</a>."],
  signedIn: ["Signed in as", "מחובר/ת בתור"], siteTitle: ["I&D Projects Knowledge Base", "מאגר הידע של I&D Projects"],
  newArticle: ["New article", "מאמר חדש"], newTopic: ["New topic", "נושא חדש"], edit: ["Edit", "עריכה"], del: ["Delete", "מחיקה"],
  rename: ["Rename", "שינוי שם"], save: ["Save", "שמירה"], cancel: ["Cancel", "ביטול"],
  fTitle: ["Title", "כותרת"], fSummary: ["Short summary (shown on the card)", "תקציר קצר (מוצג בכרטיס)"], fTopic: ["Topic", "נושא"], fBody: ["Content", "תוכן"],
  fTopicName: ["Topic name", "שם הנושא"], fTopicDesc: ["What is this topic about? (optional)", "על מה הנושא? (לא חובה)"],
  needTitle: ["Give the article a title.", "יש לתת כותרת למאמר."], needTopic: ["Choose a topic — or create one first.", "יש לבחור נושא — או ליצור קודם."], needName: ["Give the topic a name.", "יש לתת שם לנושא."],
  delArticle: ["Delete “{t}”? This cannot be undone here (the file's history on GitHub keeps older versions).", "למחוק את “{t}”? אי אפשר לבטל כאן (היסטוריית הקובץ ב-GitHub שומרת גרסאות קודמות)."],
  delTopic: ["Delete the topic “{t}” and its {n} article(s)?", "למחוק את הנושא “{t}” ואת {n} המאמרים שבו?"],
  saving: ["Saving…", "שומר…"], saved: ["Saved.", "נשמר."], failed: ["Could not save: ", "השמירה נכשלה: "],
  loadFail: ["The Knowledge Base could not be loaded: ", "לא ניתן לטעון את מאגר הידע: "],
  noToken: ["This device is not connected to the shared data yet. Open WorkDesk from the Employee Portal and sign in — it asks for the GitHub access token once — then come back here.", "המכשיר עדיין לא מחובר לנתונים המשותפים. פתחו את WorkDesk מפורטל העובדים והתחברו — הוא מבקש פעם אחת את אסימון הגישה של GitHub — ואז חזרו לכאן."],
  dark: ["Switch to the dark theme", "מעבר לערכת נושא כהה"], light: ["Switch to the light theme", "מעבר לערכת נושא בהירה"],
  bold: ["Bold", "מודגש"], italic: ["Italic", "נטוי"], h2: ["Heading", "כותרת"], h3: ["Subheading", "כותרת משנה"], ul: ["Bullet list", "רשימה"], ol: ["Numbered list", "רשימה ממוספרת"],
  link: ["Link", "קישור"], quote: ["Quote", "ציטוט"], clearfmt: ["Clear formatting", "ניקוי עיצוב"], linkAsk: ["Link address (https://…)", "כתובת הקישור (https://…)"],
  by: ["by", "מאת"]
};
var ROLE_NAMES = {
  EMP: ["Employee", "עובד/ת"], SEN: ["Senior Employee", "עובד/ת בכיר/ה"], TL: ["Team Lead", "ראש צוות"], PM: ["Project Manager", "מנהל/ת פרויקט"],
  OPS: ["Operations", "תפעול"], FIN: ["Finance", "כספים"], CEO: ["CEO / Founder", "מנכ\"ל / מייסד"], EXT: ["External Contractor", "קבלן חיצוני"], VIEW: ["Viewer", "צופה"]
};
function T(k) { var v = UI[k]; return LANG === "he" ? v[1] : v[0]; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function textOf(html) { var d = document.createElement("div"); d.innerHTML = html; return d.textContent || ""; }
function uid(p) { return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function whenOf(iso) { try { return new Date(iso).toLocaleDateString(LANG === "he" ? "he-IL" : "en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return iso || ""; } }

/* ---------------- safe HTML: only these tags and links survive ---------------- */
var OK_TAGS = { P: 1, BR: 1, H2: 1, H3: 1, UL: 1, OL: 1, LI: 1, STRONG: 1, B: 1, EM: 1, I: 1, U: 1, A: 1, BLOCKQUOTE: 1, CODE: 1, PRE: 1, HR: 1, TABLE: 1, THEAD: 1, TBODY: 1, TR: 1, TH: 1, TD: 1, DIV: 1, SPAN: 1 };
function clean(html) {
  var box = document.createElement("div"); box.innerHTML = html;
  (function walk(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) return;
      if (n.nodeType !== 1) { node.removeChild(n); return; }
      if (!OK_TAGS[n.tagName]) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META)$/.test(n.tagName)) { node.removeChild(n); return; } walk(n); while (n.firstChild) node.insertBefore(n.firstChild, n); node.removeChild(n); return; }
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        if (n.tagName === "A" && a.name === "href" && /^(https?:|mailto:|#)/i.test(a.value.trim())) return;
        n.removeAttribute(a.name);
      });
      if (n.tagName === "A") { n.setAttribute("target", "_blank"); n.setAttribute("rel", "noopener noreferrer"); }
      walk(n);
    });
  })(box);
  return box.innerHTML;
}

/* ---------------- who may change the content ---------------- */
function canEdit(u) { var a = IDPortal.access(u); return !!u && (u.role === "CEO" || u.role === "OPS" || a.hr === "Admin"); }

/* ---------------- storage ---------------- */
var LOCAL_KEY = "idp-kb-v1";
function starter() {
  var now = new Date().toISOString();
  return {
    cats: [
      { id: "c-start", title: "Getting started", desc: "What a new colleague needs in the first days." },
      { id: "c-company", title: "About I&D Projects", desc: "Who we are and how we work." }
    ],
    articles: [
      { id: "a-welcome", cat: "c-start", title: "Welcome to I&D Projects", summary: "Where to find things.", updated: now, by: "",
        body: "<p>Welcome! This Knowledge Base is the team's shared place for anything worth writing down — how we work, guides, checklists and decisions.</p><p>The Employee Portal has four parts: <strong>WorkDesk</strong> (time and work), <strong>Taskana</strong> (tasks and projects), <strong>Human Resources</strong> and this <strong>Knowledge Base</strong>.</p>" },
      { id: "a-howto", cat: "c-company", title: "How to add to this Knowledge Base", summary: "Topics, articles, editing and removing.", updated: now, by: "",
        body: "<p>The founders, Operations and the HR Manager can change the Knowledge Base; everyone else can read it.</p><ul><li><strong>New topic</strong> — a group of articles, shown as a heading on the home page.</li><li><strong>New article</strong> — choose its topic, write a title and a short summary, then the content. Use the toolbar for headings, lists, bold and links.</li><li><strong>Edit</strong> and <strong>Delete</strong> appear on every article, and <strong>Rename</strong> and <strong>Delete</strong> on every topic.</li></ul><p>Everything is saved to the company data file, so changes appear for everyone.</p>" }
    ]
  };
}
var Store = (function () {
  var C = (typeof PORTAL_CONFIG !== "undefined" && PORTAL_CONFIG) || {}, g = C.github || {};
  var remote = C.storage === "github" && g.owner && g.repo;
  var GH = "https://api.github.com";
  function token() { try { return IDPMs.on ? "microsoft" : localStorage.getItem(IDPortal.GITHUB_TOKEN_KEY) || ""; } catch (e) { return ""; } }
  function fail(msg, extra) { var e = new Error(msg); Object.assign(e, extra || {}); return e; }
  function ghFetch(method, path, body, accept) {
    var tok = token();
    if (!tok) return Promise.reject(fail(T("noToken"), { token: true }));
    if (IDPMs.on) return IDPMs.request(method, path, body, accept).catch(function () { throw fail("No connection to the portal's server.", { network: true }); });
    return fetch(GH + path, { method: method, cache: "no-store", headers: { Authorization: "Bearer " + tok, Accept: accept || "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { if (r.status === 401) throw fail("GitHub refused the access token — it may have expired. Sign in to WorkDesk to enter a new one.", { token: true }); return r; },
            function () { throw fail("No connection to GitHub.", { network: true }); });
  }
  function httpError(r) { return r.json().then(function (j) { return fail((j && j.message) || ("GitHub error " + r.status), { status: r.status }); }, function () { return fail("GitHub error " + r.status, { status: r.status }); }); }
  var df = remote ? IDData.make("kb", { fetch: ghFetch, repo: "/repos/" + encodeURIComponent(g.owner) + "/" + encodeURIComponent(g.repo), branch: C.dataBranch || "main", file: C.dataFile || "ID-Projects-Data.json", httpError: httpError,
    message: function () { var u = IDPortal.sessionUser(); return "Knowledge Base: updated" + (u && u.fullName ? " by " + u.fullName : ""); } }) : null;
  function fresh() {
    if (!remote) { var t = null; try { t = localStorage.getItem(LOCAL_KEY); } catch (e) {} return Promise.resolve(t ? { data: JSON.parse(t), etag: null } : { data: starter(), etag: null, isNew: true }); }
    return df.read().then(function (r) { return r ? { data: JSON.parse(r.text), etag: r.etag } : { data: starter(), etag: null, isNew: true }; });
  }
  function put(data, etag) {
    var text = JSON.stringify(data);
    if (!remote) { try { localStorage.setItem(LOCAL_KEY, text); } catch (e) { return Promise.reject(e); } return Promise.resolve({ etag: null }); }
    return df.write(text, etag);
  }
  /* apply ONE change to the newest data (retry if somebody saved in between) */
  function mutate(fn) {
    var n = 0;
    (function noop() {})();
    function go() {
      return fresh().then(function (s) {
        var d = clone(s.data); fn(d);
        return put(d, s.etag).then(function (w) { if (w && w.conflict) { if (++n > 4) throw fail("Someone else is saving at the same time — try again."); return go(); } return d; });
      });
    }
    return go();
  }
  return { fresh: fresh, mutate: mutate, remote: remote };
})();

/* ---------------- state and rendering ---------------- */
var DB = { cats: [], articles: [] }, USER = null, EDITOR = false;
var main = document.getElementById("main"), q = document.getElementById("q"), tocEl = document.getElementById("toc");
function byId(id) { for (var i = 0; i < DB.articles.length; i++) if (DB.articles[i].id === id) return DB.articles[i]; return null; }
function catOf(id) { for (var i = 0; i < DB.cats.length; i++) if (DB.cats[i].id === id) return DB.cats[i]; return null; }
function inCat(id) { return DB.articles.filter(function (a) { return a.cat === id; }); }
function minutes(a) { return Math.max(1, Math.round(textOf(a.body).split(/\s+/).length / 200)); }
var ICO = {
  topic: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="M15 5l4 4"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'
};
function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICO[k] || ICO.doc) + '</svg>'; }
function card(a) {
  return '<a class="tcard" href="#/' + a.id + '">' + icon("doc") + '<b>' + esc(a.title) + '</b><span>' + esc(a.summary || "") + '</span><em>' + T("minRead").replace("{n}", minutes(a)) + '</em></a>';
}
function tbtn(act, id, label, ic, cls) { return '<button type="button" class="kbbtn ' + (cls || "") + '" data-act="' + act + '"' + (id ? ' data-id="' + esc(id) + '"' : "") + '>' + icon(ic) + '<span>' + esc(label) + '</span></button>'; }
function setReading(on) { document.body.classList.toggle("reading", on); }
function msg(text, bad) { var m = document.getElementById("kbmsg"); if (!m) { m = document.createElement("div"); m.id = "kbmsg"; m.className = "kbmsg"; m.setAttribute("role", "status"); document.body.appendChild(m); } m.textContent = text; m.className = "kbmsg" + (bad ? " bad" : "") + " on"; clearTimeout(msg.t); msg.t = setTimeout(function () { m.className = "kbmsg"; }, bad ? 7000 : 2200); }

function renderHome() {
  document.title = T("siteTitle"); setReading(false);
  var html = '<div class="kbhead"><div><h2 class="home-h">' + T("homeH") + '</h2><p class="home-sub">' + T("homeSub") + '</p></div>' +
    (EDITOR ? '<div class="kbacts">' + tbtn("new-topic", "", T("newTopic"), "plus", "ghost") + (DB.cats.length ? tbtn("new-article", "", T("newArticle"), "plus") : "") + '</div>' : '') + '</div>';
  if (!DB.cats.length) html += '<p class="soon">' + T("empty") + '</p>';
  html += DB.cats.map(function (c) {
    var list = inCat(c.id);
    return '<section class="group" id="cat-' + esc(c.id) + '"><div class="group-h">' + icon("topic") + '<h2>' + esc(c.title) + '</h2><span>' + esc(c.desc || "") + '</span>' +
      (EDITOR ? '<span class="kbtools">' + tbtn("new-article", c.id, T("newArticle"), "plus", "mini") + tbtn("rename-topic", c.id, T("rename"), "edit", "mini") + tbtn("del-topic", c.id, T("del"), "trash", "mini danger") + '</span>' : '') + '</div>' +
      (list.length ? '<div class="tcards">' + list.map(card).join("") + '</div>' : '<p class="soon">' + T("emptyTopic") + '</p>') + '</section>';
  }).join("");
  main.innerHTML = html;
  tocEl.innerHTML = ""; if (window.IDToc) IDToc.render(tocEl, [{ title: T("title"), items: DB.cats.map(function (c) { return { text: c.title, target: "cat-" + c.id }; }) }]);
}
function renderArticle(a) {
  var c = catOf(a.cat), list = inCat(a.cat), i = list.indexOf(a), prev = list[i - 1], next = list[i + 1];
  document.title = a.title + " · " + T("siteTitle"); setReading(true);
  main.innerHTML = '<div class="reader"><a class="backbtn" href="#/">' + icon("back") + T("allTopics") + '</a>' +
    '<div class="crumbs"><a href="#/">' + T("title") + '</a> › ' + esc(c ? c.title : "") + '</div>' +
    '<article><h1>' + esc(a.title) + '</h1><div class="meta">' + T("minRead").replace("{n}", minutes(a)) + ' · ' + T("updated") + ' ' + esc(whenOf(a.updated)) + (a.by ? ' · ' + T("by") + ' ' + esc(a.by) : '') + '</div>' +
    (EDITOR ? '<div class="kbacts" style="margin:0 0 14px">' + tbtn("edit-article", a.id, T("edit"), "edit", "ghost") + tbtn("del-article", a.id, T("del"), "trash", "ghost danger") + '</div>' : '') +
    clean(a.body) + '</article>' +
    '<div class="pager">' + (prev ? '<a href="#/' + prev.id + '"><small>' + T("prev") + '</small>' + esc(prev.title) + '</a>' : '') + (next ? '<a class="next" href="#/' + next.id + '"><small>' + T("next") + '</small>' + esc(next.title) + '</a>' : '') + '</div></div>';
  var heads = main.querySelectorAll("article h2, article h3");
  heads.forEach(function (h, k) { if (!h.id) h.id = "s-" + (k + 1); });
  if (window.IDToc) IDToc.render(tocEl, [{ title: c ? c.title : T("title"), items: list.map(function (x) { return { text: x.title, href: "#/" + x.id, cur: x === a }; }) }].concat(heads.length ? [{ title: "·", items: Array.prototype.map.call(heads, function (h) { return { text: h.textContent, target: h.id, level: h.tagName === "H3" ? 2 : 1 }; }) }] : []));
}
function renderSearch(term) {
  var t = term.trim().toLowerCase();
  var hits = DB.articles.filter(function (a) { return [a.title, a.summary, textOf(a.body)].join(" ").toLowerCase().indexOf(t) >= 0; });
  document.title = T("search") + " · " + T("siteTitle"); setReading(false);
  main.innerHTML = '<h2 class="home-h">' + (hits.length === 1 ? T("results1") : T("resultsN").replace("{n}", hits.length)) + ' “' + esc(term.trim()) + '”</h2>' +
    (hits.length ? '<p class="home-sub"><a href="#/" data-clear>' + T("clear") + '</a></p><div class="tcards">' + hits.map(card).join("") + '</div>' : '<p class="home-sub">' + T("none") + '</p>');
  tocEl.innerHTML = "";
}
function route() {
  var id = (location.hash || "").replace(/^#\/?/, ""), a = id ? byId(id) : null;
  if (q.value.trim() && !id) { renderSearch(q.value); return; }
  if (a) renderArticle(a); else renderHome();
  window.scrollTo(0, 0); if (window.IDToc) IDToc.spy();
}
function reload() { return Store.fresh().then(function (s) { DB = s.data; DB.cats = DB.cats || []; DB.articles = DB.articles || []; route(); }); }

/* ---------------- dialogs and the editor ---------------- */
function dialog(html, onMount) {
  var back = document.createElement("div"); back.className = "kbdlg"; back.setAttribute("role", "dialog"); back.setAttribute("aria-modal", "true");
  back.innerHTML = '<div class="kbcard">' + html + '</div>'; document.body.appendChild(back);
  function close() { back.remove(); document.removeEventListener("keydown", esck); }
  function esck(e) { if (e.key === "Escape") close(); }
  document.addEventListener("keydown", esck);
  back.addEventListener("mousedown", function (e) { if (e.target === back) close(); });
  onMount(back.firstChild, close);
  var f = back.querySelector("input,textarea,[contenteditable]"); if (f) f.focus();
  return close;
}
function confirmBox(text, yes, ok) {
  dialog('<p class="kbq">' + esc(text) + '</p><div class="kbrow"><button class="kbbtn ghost" data-no>' + esc(T("cancel")) + '</button><button class="kbbtn danger solid" data-yes>' + esc(yes) + '</button></div>', function (box, close) {
    box.querySelector("[data-no]").onclick = close; box.querySelector("[data-yes]").onclick = function () { close(); ok(); };
  });
}
function run(promise, done) {
  msg(T("saving")); return promise.then(function () { msg(T("saved")); return reload(); }).then(function () { if (done) done(); }, function (e) { msg(T("failed") + (e && e.message || e), true); });
}
function topicDialog(c) {
  dialog('<h3>' + esc(c ? T("rename") : T("newTopic")) + '</h3><label>' + esc(T("fTopicName")) + '<input id="kt" maxlength="80" value="' + esc(c ? c.title : "") + '"></label>' +
    '<label>' + esc(T("fTopicDesc")) + '<input id="kd" maxlength="160" value="' + esc(c ? c.desc || "" : "") + '"></label><p class="kberr" id="ke"></p>' +
    '<div class="kbrow"><button class="kbbtn ghost" data-no>' + esc(T("cancel")) + '</button><button class="kbbtn solid" data-yes>' + esc(T("save")) + '</button></div>', function (box, close) {
    box.querySelector("[data-no]").onclick = close;
    box.querySelector("[data-yes]").onclick = function () {
      var t = box.querySelector("#kt").value.trim(), d = box.querySelector("#kd").value.trim();
      if (!t) { box.querySelector("#ke").textContent = T("needName"); return; }
      close();
      run(Store.mutate(function (db) { if (c) { var x = db.cats.filter(function (k) { return k.id === c.id; })[0]; if (x) { x.title = t; x.desc = d; } } else db.cats.push({ id: uid("c"), title: t, desc: d }); }));
    };
  });
}
function articleDialog(a, catId) {
  if (!DB.cats.length) { topicDialog(null); return; }
  var tools = [["bold", "bold", "<b>B</b>"], ["italic", "italic", "<i>I</i>"], ["h2", "formatBlock:H2", "H2"], ["h3", "formatBlock:H3", "H3"], ["ul", "insertUnorderedList", "•"], ["ol", "insertOrderedList", "1."], ["quote", "formatBlock:BLOCKQUOTE", "❝"], ["link", "link", "🔗"], ["clearfmt", "removeFormat", "⌫"]];
  var opts = DB.cats.map(function (c) { return '<option value="' + esc(c.id) + '"' + ((a ? a.cat : catId) === c.id ? " selected" : "") + '>' + esc(c.title) + '</option>'; }).join("");
  dialog('<h3>' + esc(a ? T("edit") : T("newArticle")) + '</h3>' +
    '<label>' + esc(T("fTitle")) + '<input id="at" maxlength="140" value="' + esc(a ? a.title : "") + '"></label>' +
    '<label>' + esc(T("fTopic")) + '<select id="ac">' + opts + '</select></label>' +
    '<label>' + esc(T("fSummary")) + '<input id="as" maxlength="200" value="' + esc(a ? a.summary || "" : "") + '"></label>' +
    '<div class="edlabel">' + esc(T("fBody")) + '</div><div class="edtools">' + tools.map(function (t) { return '<button type="button" class="edb" data-cmd="' + t[1] + '" title="' + esc(T(t[0])) + '" aria-label="' + esc(T(t[0])) + '">' + t[2] + '</button>'; }).join("") + '</div>' +
    '<div class="edbody" id="ab" contenteditable="true" role="textbox" aria-multiline="true"></div><p class="kberr" id="ke"></p>' +
    '<div class="kbrow"><button class="kbbtn ghost" data-no>' + esc(T("cancel")) + '</button><button class="kbbtn solid" data-yes>' + esc(T("save")) + '</button></div>', function (box, close) {
    var ed = box.querySelector("#ab"); ed.innerHTML = a ? clean(a.body) : "<p><br></p>";
    box.classList.add("wide");
    box.querySelectorAll(".edb").forEach(function (b) {
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        var c = b.getAttribute("data-cmd"); ed.focus();
        if (c === "link") { var u = prompt(T("linkAsk"), "https://"); if (u && /^(https?:|mailto:)/i.test(u.trim())) document.execCommand("createLink", false, u.trim()); return; }
        if (c.indexOf("formatBlock:") === 0) { var tag = c.split(":")[1], cur = document.queryCommandValue("formatBlock"); document.execCommand("formatBlock", false, String(cur).toUpperCase() === tag ? "P" : tag); return; }
        document.execCommand(c, false, null);
      });
    });
    ed.addEventListener("paste", function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData("text/plain"); document.execCommand("insertText", false, t); });
    box.querySelector("[data-no]").onclick = close;
    box.querySelector("[data-yes]").onclick = function () {
      var title = box.querySelector("#at").value.trim(), cat = box.querySelector("#ac").value, sum = box.querySelector("#as").value.trim(), body = clean(ed.innerHTML);
      if (!title) { box.querySelector("#ke").textContent = T("needTitle"); return; }
      if (!cat) { box.querySelector("#ke").textContent = T("needTopic"); return; }
      close();
      var id = a ? a.id : uid("a"), now = new Date().toISOString(), by = USER && USER.fullName || "";
      run(Store.mutate(function (db) {
        var x = db.articles.filter(function (k) { return k.id === id; })[0];
        if (x) { x.title = title; x.cat = cat; x.summary = sum; x.body = body; x.updated = now; x.by = by; }
        else db.articles.push({ id: id, cat: cat, title: title, summary: sum, body: body, updated: now, by: by });
      }), function () { location.hash = "#/" + id; });
    };
  });
}
main.addEventListener("click", function (e) {
  var b = e.target.closest("[data-act]");
  if (e.target.closest("[data-clear]")) { e.preventDefault(); q.value = ""; history.replaceState(null, "", "#/"); route(); return; }
  if (!b || !EDITOR) return;
  var act = b.getAttribute("data-act"), id = b.getAttribute("data-id");
  if (act === "new-topic") topicDialog(null);
  else if (act === "rename-topic") topicDialog(catOf(id));
  else if (act === "new-article") articleDialog(null, id || (DB.cats[0] && DB.cats[0].id));
  else if (act === "edit-article") articleDialog(byId(id));
  else if (act === "del-article") { var a = byId(id); confirmBox(T("delArticle").replace("{t}", a.title), T("del"), function () { run(Store.mutate(function (db) { db.articles = db.articles.filter(function (x) { return x.id !== id; }); }), function () { location.hash = "#/"; }); }); }
  else if (act === "del-topic") { var c = catOf(id), n = inCat(id).length; confirmBox(T("delTopic").replace("{t}", c.title).replace("{n}", n), T("del"), function () { run(Store.mutate(function (db) { db.cats = db.cats.filter(function (x) { return x.id !== id; }); db.articles = db.articles.filter(function (x) { return x.cat !== id; }); })); }); }
});

/* ---------------- start ---------------- */
document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = T(el.getAttribute("data-t")); });
document.querySelectorAll("[data-tip]").forEach(function (el) { el.title = T(el.getAttribute("data-tip")); el.setAttribute("aria-label", el.title); });
q.placeholder = T("search"); q.setAttribute("aria-label", T("search"));
if (window.IDToc) IDToc.track(document.getElementById("topbar"));
(function (b) {
  var he = LANG === "he"; b.textContent = he ? "English" : "עברית"; b.lang = he ? "en" : "he";
  b.addEventListener("click", function () { IDPortal.setLang(he ? "en" : "he"); });
})(document.getElementById("langbtn"));
(function boot() {
  USER = IDPortal.gate("kb");
  if (!USER) return;
  EDITOR = canEdit(USER);
  var nm = LANG === "he" && USER.fullNameHe ? USER.fullNameHe : (USER.fullName || USER.email || "");
  document.getElementById("who").innerHTML = T("signedIn") + ' <b>' + esc(nm) + '</b> · ' + esc((ROLE_NAMES[USER.role] || [USER.role, USER.role])[LANG === "he" ? 1 : 0]);
  document.getElementById("shell").hidden = false; document.getElementById("searchwrap").hidden = false;
  window.addEventListener("hashchange", function () { q.value = ""; route(); });
  q.addEventListener("input", function () { if (q.value.trim()) { if (location.hash && location.hash !== "#/") history.replaceState(null, "", "#/"); renderSearch(q.value); } else route(); });
  reload().catch(function (e) { main.innerHTML = '<p class="soon">' + esc(T("loadFail") + (e && e.message || e)) + '</p>'; });
})();
(function () {
  var btn = document.getElementById("themebtn");
  function paint(t) {
    document.documentElement.setAttribute("data-theme", t);
    btn.innerHTML = t === "dark" ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>';
    btn.setAttribute("aria-label", t === "dark" ? T("light") : T("dark")); btn.title = btn.getAttribute("aria-label");
  }
  paint(IDPortal.theme());
  btn.addEventListener("click", function () { var next = IDPortal.theme() === "dark" ? "light" : "dark"; IDPortal.setTheme(next); paint(next); });
})();
