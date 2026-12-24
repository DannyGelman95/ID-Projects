"use strict";
/* הוצאות העסק — the page: the expense list, the rules table, the report and the settings. Hebrew only. */
document.documentElement.lang = "he"; document.documentElement.dir = "rtl";
(function () {
  var R = EX_RULES, C = EXCalc, DB = { settings: {}, entries: [] }, RES = {}, USER = null;
  var $ = function (id) { return document.getElementById(id); }, main = $("main");
  var today = (function () { var d = new Date(); return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); })();
  var view = { tab: "list", year: +today.slice(0, 4), q: "", only: "", cq: "" };
  var rep = { kind: "year", year: view.year, part: 1, from: "", to: "" };
  var MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nis(n, dec) { return '<bdi class="num">' + nisT(n, dec) + "</bdi>"; }
  function nisT(n, dec) { return (n < 0 ? "-" : "") + "₪" + Math.abs(n || 0).toLocaleString("en-US", { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 }); }
  function dmy(d) { return d ? d.slice(8, 10) + "." + d.slice(5, 7) + "." + d.slice(0, 4) : ""; }
  function person(id) {
    if (!id || id === "biz") return "חשבון העסק";
    var d = IDPortal.workdesk(), u = d && d.users.filter(function (x) { return x.id === id; })[0]; return u ? u.fullNameHe || u.fullName : "אדם שהוסר";
  }
  function people() { var d = IDPortal.workdesk(); return d ? d.users.filter(function (u) { return u.isActive && u.id !== "u-office"; }) : []; }
  function entry(id) { return DB.entries.filter(function (e) { return e.id === id; })[0]; }
  function uid() { return "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function opts(list, cur) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur == null ? "" : cur) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join(""); }
  function years() { var y = {}; y[+today.slice(0, 4)] = 1; DB.entries.forEach(function (e) { y[+e.date.slice(0, 4)] = 1; }); y[rep.year] = 1; return Object.keys(y).map(Number).sort().reverse(); }
  function toast(t, bad) { var m = $("toast"); m.textContent = t; m.className = "toast on" + (bad ? " bad" : ""); clearTimeout(toast.t); toast.t = setTimeout(function () { m.className = "toast"; }, bad ? 8000 : 2400); }

  /* ---------- shell ---------- */
  function draw() {
    RES = C.all(DB.entries, DB.settings);
    document.querySelectorAll("#tabs button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === view.tab); });
    ({ list: drawList, rules: drawRules, report: drawReport, settings: drawSettings })[view.tab]();
  }
  function go(tab) { view.tab = tab; draw(); window.scrollTo(0, 0); }
  function reload() { return EXStore.fresh().then(function (s) { DB = s.data; draw(); }); }
  function save(fn, ok) { return EXStore.mutate(fn).then(function (d) { DB = d; draw(); toast(ok || "נשמר"); }); }

  /* ---------- 1. the expenses ---------- */
  function drawList() {
    var S = DB.settings, y = view.year, P = C.report(DB.entries, S, y + "-01-01", y + "-12-31"), T = P.T, h = "";
    if (!S.vat && S.form !== "company") h += '<div class="notice"><div><b>כדאי להתחיל בהגדרות</b><p>המעמד במע״מ קובע אם אפשר לקזז מע״מ. עד שייבחר, החישוב הוא לפי עוסק מורשה.</p></div><button class="b ghost" data-go="settings">להגדרות העסק</button></div>';
    h += '<div class="head"><h1>הוצאות</h1><label class="inline">שנת מס <select id="year">' + opts(years().map(function (v) { return [v, v]; }), y) + '</select></label><button class="b" data-new>' + ICO.plus + "הוצאה חדשה</button></div>";
    if (!DB.entries.length) {
      main.innerHTML = h + '<div class="empty"><h2>עוד לא נרשמו הוצאות</h2><p>רושמים הוצאה, בוחרים סוג, ומקבלים מיד כמה ממנה מוכר למס וכמה מע״מ אפשר לקזז. אפשר לצלם את החשבונית ישר מהטלפון.</p><p>גם הוצאות ששילמתם מהכיס לפני פתיחת העסק כדאי לרשום כבר עכשיו.</p><button class="b" data-new>' + ICO.plus + 'רישום ההוצאה הראשונה</button> <button class="b ghost" data-go="rules">מה מוכר ומה לא</button></div>';
      return;
    }
    h += '<dl class="sum"><div class="lead"><dt>מוכר למס הכנסה</dt><dd>' + nis(T.total) + "</dd><small>מתוך " + nis(T.gross) + " ששולמו" + (T.dep ? ", כולל פחת של " + nis(T.dep) : "") + "</small></div>" +
      "<div><dt>מע״מ לקיזוז</dt><dd>" + nis(T.vatDed) + "</dd><small>" + (C.exempt(S) ? "עוסק פטור לא מקזז מע״מ" : "מתוך " + nis(T.vat) + " ששולמו") + "</small></div>" +
      '<div class="' + (T.missing ? "warn" : "") + '"><dt>דורש השלמה</dt><dd class="num">' + T.missing + "</dd><small>" + (T.pending ? nis(T.pending) + " יתווספו אחרי ההשלמה" : T.missing ? "חסרים פרטים" : "הכול מלא") + "</small></div></dl>";
    h += '<div class="filters"><input type="search" id="q" placeholder="חיפוש ספק, סוג או הערה" aria-label="חיפוש" value="' + esc(view.q) + '"><select id="only" aria-label="סינון">' +
      opts([["", "כל ההוצאות"], ["need", "דורש השלמה"], ["nofile", "בלי צילום מסמך"]].concat(R.CATS.filter(function (c) { return DB.entries.some(function (e) { return e.cat === c.id; }); }).map(function (c) { return [c.id, c.name]; })), view.only) + '</select></div><div id="rows"></div>';
    main.innerHTML = h; drawRows();
  }
  function drawRows() {
    var q = view.q.trim().toLowerCase(), last = "", h = "", n = 0;
    DB.entries.filter(function (e) {
      if (+e.date.slice(0, 4) !== view.year) return false;
      var c = C.cat(e.cat) || {};
      if (view.only === "need" ? !RES[e.id].need.length : view.only === "nofile" ? e.file : view.only && e.cat !== view.only) return false;
      return !q || [e.supplier, c.name, e.note, e.docNo, e.who, e.trip].join(" ").toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.created || "") < (b.created || "") ? 1 : -1; }).forEach(function (e) {
      var r = RES[e.id], c = C.cat(e.cat) || { name: "לא נבחר סוג" }, m = +e.date.slice(5, 7); n++;
      if (m !== last) { h += (last ? "</ul>" : "") + '<h2 class="month">' + MONTHS[m - 1] + '</h2><ul class="rows">'; last = m; }
      h += '<li><button data-edit="' + esc(e.id) + '"><span class="rmain"><b>' + esc(e.supplier || c.name) + "</b><span>" + (e.supplier ? esc(c.name) + " · " : "") + dmy(e.date) + (e.file ? " · " + ICO.clip + "מסמך מצורף" : "") + "</span>" +
        (r.need.length ? '<em class="need">חסר: ' + esc(r.need.join(", ")) + "</em>" : "") + '</span><span class="ramt">' + nis(r.gross, true) + "<span>" + (r.blocked ? "ממתין" : r.asset ? "פחת השנה " + nis(r.rec) : "מוכר " + nis(r.rec)) + "</span></span></button></li>";
    });
    $("rows").innerHTML = n ? h + "</ul>" : '<p class="none">' + (view.q || view.only ? "אין הוצאות שמתאימות לחיפוש." : "אין הוצאות בשנה הזו.") + "</p>";
  }

  /* ---------- 2. what is recognized ---------- */
  function srcNote(c) { return c.src === "check" ? '<span class="tag chk">לבדיקה עם רו״ח</span>' : ""; }
  function vatText(c) {
    if (c.rule === "asset") return "כן, מלבד רכב פרטי";
    var v = c.vat; if (v === "none" && c.options && c.options.some(function (o) { return o.vat === "inv"; })) return "רק לאורח מחו״ל";
    return v === "inv" ? "כן, עם חשבונית מס" : v === "mix" ? "לפי השימוש" : v === "mixcar" ? "שני שלישים או רבע" : typeof v === "number" ? v + "%" : "לא";
  }
  function drawRules() {
    main.innerHTML = '<div class="head"><h1>מה מוכר לעסק שלנו</h1></div><p class="intro">סוגי ההוצאות שרלוונטיים לכתיבה טכנית, הדרכה, ייעוץ, ניהול פרויקטים ופיתוח. לחיצה על שורה פותחת הסבר, ומשם אפשר לרשום הוצאה.</p>' +
      '<div class="filters"><input type="search" id="cq" placeholder="חיפוש: מחשב, מסעדה, דלק…" aria-label="חיפוש סוג הוצאה" value="' + esc(view.cq) + '"></div><div id="cats"></div>' +
      '<section class="fineprint"><h2>על מה זה מבוסס</h2><p>הכללים נבדקו ב־' + dmy(R.CHECKED) + '. הם מתאימים לעבודה השוטפת ואינם ייעוץ מס. מה שמסומן ״לבדיקה עם רו״ח״ לא היה חד־משמעי במקורות.</p><ul>' + R.SOURCES.map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + "</a></li>"; }).join("") + "</ul></section>";
    drawCats();
  }
  function drawCats() {
    var q = view.cq.trim().toLowerCase(), h = "";
    R.GROUPS.forEach(function (g) {
      var list = R.CATS.filter(function (c) { return c.g === g.id && (!q || (c.name + " " + c.eg + " " + c.how).toLowerCase().indexOf(q) >= 0); });
      if (!list.length) return;
      h += '<h2 class="month">' + esc(g.name) + '</h2><div class="cats"><div class="cathead" aria-hidden="true"><span>סוג ההוצאה</span><span>מוכר למס הכנסה</span><span>קיזוז מע״מ</span></div>' + list.map(function (c) {
        return '<details><summary><span class="cname"><b>' + esc(c.name) + "</b><span>" + esc(c.eg) + '</span></span><span class="crec">' + esc(c.short) + '</span><span class="cvat"><i>מע״מ: </i>' + esc(vatText(c)) + "</span></summary><div class=\"cbody\"><p>" + esc(c.how) + "</p>" +
          (c.options && c.options[0].pct != null ? "<ul>" + c.options.map(function (o) { return "<li>" + esc(o.name) + ": <b>" + o.pct + "%</b></li>"; }).join("") + "</ul>" : "") +
          (c.rule === "asset" ? "<ul>" + Object.keys(R.ASSETS).map(function (k) { var a = R.ASSETS[k]; return "<li>" + esc(a.name) + ": <b>" + a.rate + "%</b> לשנה" + (a.src === "check" ? " (לבדיקה)" : "") + "</li>"; }).join("") + "</ul>" : "") +
          (c.check ? '<p class="chkp">' + srcNote(c) + " " + esc(c.check) + "</p>" : "") + '<button class="b ghost" data-new="' + c.id + '">' + ICO.plus + "רישום הוצאה מסוג זה</button></div></details>";
      }).join("") + "</div>";
    });
    $("cats").innerHTML = h || '<p class="none">לא נמצא סוג הוצאה מתאים. נסו מילה אחרת.</p>';
  }

  /* ---------- 3. the report ---------- */
  function range() {
    var y = rep.year, p = rep.part;
    if (rep.kind === "year") return [y + "-01-01", y + "-12-31", "שנת המס " + y];
    if (rep.kind === "custom") return [rep.from || y + "-01-01", rep.to || today, dmy(rep.from || y + "-01-01") + " עד " + dmy(rep.to || today)];
    var a = rep.kind === "two" ? (Math.min(p, 6) - 1) * 2 + 1 : p, b = rep.kind === "two" ? a + 1 : a;
    return [y + "-" + p2(a) + "-01", y + "-" + p2(b) + "-" + p2(new Date(y, b, 0).getDate()), (a === b ? MONTHS[a - 1] : MONTHS[a - 1] + "–" + MONTHS[b - 1]) + " " + y];
  }
  function drawReport() {
    var S = DB.settings, rg = range(), P = C.report(DB.entries, S, rg[0], rg[1]), T = P.T;
    var parts = rep.kind === "two" ? [1, 2, 3, 4, 5, 6].map(function (i) { return [i, MONTHS[i * 2 - 2] + "–" + MONTHS[i * 2 - 1]]; }) : MONTHS.map(function (m, i) { return [i + 1, m]; });
    var h = '<div class="head noprint"><h1>דו״ח הוצאות</h1></div><div class="filters noprint"><label>תקופה<select id="rkind">' + opts([["year", "שנת מס מלאה"], ["two", "דו־חודשי"], ["month", "חודשי"], ["custom", "טווח תאריכים"]], rep.kind) + "</select></label>" +
      (rep.kind !== "custom" ? '<label>שנה<select id="ryear">' + opts(years().map(function (v) { return [v, v]; }), rep.year) + "</select></label>" : '<label>מתאריך<input type="date" id="rfrom" value="' + rg[0] + '"></label><label>עד תאריך<input type="date" id="rto" value="' + rg[1] + '"></label>') +
      (rep.kind === "two" || rep.kind === "month" ? '<label>' + (rep.kind === "two" ? "חודשיים" : "חודש") + '<select id="rpart">' + opts(parts, rep.part) + "</select></label>" : "") +
      '<span class="acts"><button class="b" id="print"' + (P.rows.length || P.assets.length ? "" : " disabled") + '>הדפסה או שמירה כ־PDF</button><button class="b ghost" id="csv"' + (P.rows.length || P.assets.length ? "" : " disabled") + ">הורדה לאקסל</button></span></div>";
    if (!P.rows.length && !P.assets.length) { main.innerHTML = h + '<p class="none">אין הוצאות בתקופה הזו.</p>'; return; }
    h += '<article class="paper"><header><div><h2>דו״ח הוצאות מוכרות</h2><p>' + esc(rg[2]) + '</p></div><div class="biz"><b>' + esc(S.name || "I&D Projects") + "</b><span>" + esc(bizType(S)) + (S.taxId ? " · " + esc(S.taxId) : "") + "</span><span>הופק ב־" + dmy(today) + "</span></div></header>";
    if (T.missing) h += '<p class="paperwarn">' + (T.missing === 1 ? "בהוצאה אחת חסרים פרטים" : "ב־" + T.missing + " הוצאות חסרים פרטים") + (T.pending ? ". סכום של " + nisT(T.pending) + " לא נכלל בסכום המוכר עד להשלמה" : "") + ".</p>";
    h += '<table class="tot"><tbody><tr><th>סך ההוצאות בתקופה, כולל מע״מ</th><td>' + nis(T.gross, 1) + "</td></tr><tr><th>מע״מ ששולם לפי חשבוניות מס</th><td>" + nis(T.vat, 1) + "</td></tr><tr><th>מע״מ לקיזוז</th><td>" + nis(T.vatDed, 1) + "</td></tr><tr><th>הוצאות שוטפות מוכרות</th><td>" + nis(T.rec, 1) + "</td></tr><tr><th>פחת על ציוד</th><td>" + nis(T.dep, 1) + '</td></tr><tr class="big"><th>סך הכול מוכר למס הכנסה</th><td>' + nis(T.total, 1) + "</td></tr></tbody></table>";
    h += '<h3>לפי סוג הוצאה</h3><div class="scroll"><table><thead><tr><th>סוג</th><th>מסמכים</th><th>סכום כולל מע״מ</th><th>מע״מ לקיזוז</th><th>מוכר למס הכנסה</th></tr></thead><tbody>' + P.cats.map(function (g) { return "<tr><td>" + esc(g.c.name) + (g.c.src === "check" ? " *" : "") + '</td><td class="num">' + g.n + "</td><td>" + nis(g.gross, 1) + "</td><td>" + nis(g.vatDed, 1) + "</td><td>" + nis(g.rec, 1) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    if (P.assets.length) h += '<h3>ציוד ופחת</h3><div class="scroll"><table><thead><tr><th>פריט</th><th>תחילת שימוש</th><th>עלות לפחת</th><th>שיעור שנתי</th><th>חלק עסקי מוכר</th><th>פחת בתקופה</th></tr></thead><tbody>' + P.assets.map(function (a) { var A = R.ASSETS[a.e.asset] || {}; return "<tr><td>" + esc((A.name || "") + (a.e.note ? ", " + a.e.note : a.e.supplier ? ", " + a.e.supplier : "")) + (A.src === "check" ? " *" : "") + "</td><td>" + dmy(a.e.inUse || a.e.date) + "</td><td>" + nis(a.r.base, 1) + '</td><td class="num">' + (A.rate || 0) + '%</td><td class="num">' + Math.round((a.r.assetShare || 0) * 100) + "%</td><td>" + nis(a.dep, 1) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    if (P.rows.length) h += '<h3>פירוט</h3><div class="scroll"><table class="detail"><thead><tr><th>#</th><th>תאריך</th><th>ספק</th><th>סוג</th><th>מסמך</th><th>סכום כולל</th><th>מע״מ</th><th>מע״מ לקיזוז</th><th>מוכר</th></tr></thead><tbody>' + P.rows.map(function (x) {
      var e = x.e, r = x.r, c = x.c || { name: "" }, extra = [e.who, e.trip, e.note].filter(Boolean).join(" · ");
      return '<tr><td class="num">' + x.n + "</td><td>" + dmy(e.date) + "</td><td>" + esc(e.supplier) + (extra ? "<small>" + esc(extra) + "</small>" : "") + "</td><td>" + esc(c.name) + (r.need.length ? '<small class="need">חסר: ' + esc(r.need.join(", ")) + "</small>" : "") + (r.notes.length ? "<small>" + esc(r.notes.join(" · ")) + "</small>" : "") + "</td><td>" + esc(R.DOCS[e.doc || "none"].replace(/ \(.*/, "")) + (e.docNo ? " " + esc(e.docNo) : "") + (e.alloc ? "<small>הקצאה " + esc(e.alloc) + "</small>" : "") + "<small>" + (e.file ? "צילום שמור" : "אין צילום") + "</small></td><td>" + nis(r.gross, 1) + (e.cur && e.cur !== "ILS" ? '<small class="num">' + esc(e.amount) + " " + esc(e.cur) + "</small>" : "") + "</td><td>" + nis(r.vat, 1) + "</td><td>" + nis(r.vatDed, 1) + "</td><td>" + (r.asset ? "בפחת" : nis(r.rec, 1)) + "</td></tr>";
    }).join("") + "</tbody></table></div>";
    var pk = Object.keys(P.paid);
    if (pk.length) h += '<h3>שולם מהכיס</h3><p>סכומים ששולמו באופן פרטי וניתן להחזיר למי ששילם.</p><table class="tot"><tbody>' + pk.map(function (k) { return "<tr><th>" + esc(person(k)) + "</th><td>" + nis(P.paid[k], 1) + "</td></tr>"; }).join("") + "</tbody></table>";
    h += '<footer><p>דו״ח פנימי להעברה לרואה החשבון. אינו טופס רשמי של רשות המסים ואינו ייעוץ מס. הכללים נבדקו ב־' + dmy(R.CHECKED) + ".</p><p>* סוגים שדורשים אישור של רואה החשבון. מגבלות שנתיות (טלפון נייד, מתנות) מחושבות לפי כל השנה, ולכן הסכום בתקופה חלקית יכול להשתנות עד סוף השנה.</p></footer></article>";
    main.innerHTML = h;
  }
  function csv() {
    var rg = range(), P = C.report(DB.entries, DB.settings, rg[0], rg[1]);
    /* text that starts like a formula gets an apostrophe, so Excel shows it instead of running it */
    function cell(v) { if (typeof v === "number") return v.toFixed(2); v = String(v == null ? "" : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    var rows = [["מס׳", "תאריך", "ספק", "סוג הוצאה", "סוג מסמך", "מספר מסמך", "מספר הקצאה", "מי שילם", "סכום במקור", "מטבע", "סכום כולל מע״מ בש״ח", "מע״מ", "מע״מ לקיזוז", "מוכר למס הכנסה", "פחת בתקופה", "ממתין להשלמה", "חסר", "הערות", "צילום מסמך"]];
    P.rows.forEach(function (x) { var e = x.e, r = x.r, d = P.assets.filter(function (a) { return a.e.id === e.id; })[0]; rows.push([String(x.n), dmy(e.date), e.supplier, x.c ? x.c.name : "", R.DOCS[e.doc || "none"], e.docNo, e.alloc, person(e.paid), +e.amount * (e.refund ? -1 : 1), e.cur || "ILS", r.gross, r.vat, r.vatDed, r.asset ? 0 : r.rec, d ? d.dep : 0, r.pending, r.need.join(", "), [e.who, e.trip, e.note].concat(r.notes).filter(Boolean).join(" · "), e.file || ""]); });
    P.assets.forEach(function (a) { if (a.e.date < rg[0]) rows.push(["", dmy(a.e.date), a.e.supplier, "ציוד משנים קודמות: " + (R.ASSETS[a.e.asset] || {}).name, "", a.e.docNo, "", "", "", "", 0, 0, 0, 0, a.dep, 0, "", a.e.note, a.e.file || ""]); });
    var T = P.T; rows.push(["", "", "סך הכול", "", "", "", "", "", "", "", T.gross, T.vat, T.vatDed, T.rec, T.dep, T.pending, "", "", ""]);
    var url = URL.createObjectURL(new Blob(["\ufeff" + rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n")], { type: "text/csv;charset=utf-8" })), a = document.createElement("a");
    a.href = url; a.download = "ID-Projects-expenses-" + rg[0] + "-" + rg[1] + ".csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }

  /* ---------- 4. settings ---------- */
  var FORM_HELP = {
    "": "אפשר להתחיל לרשום גם בלי להחליט. כל החישובים יתעדכנו כשתבחרו.",
    sole: "העסק רשום על שם אדם אחד. כסף שהבעלים מושך לעצמו אינו הוצאה.",
    partnership: "עסק אחד ששייך לשניכם. הרווח מתחלק בין השותפים, וכסף שהם מושכים אינו הוצאה. שותפות יכולה להיות עוסק מורשה, ולפי חלק מהמקורות גם עוסק פטור.",
    company: "חברה היא תמיד עוסק מורשה. הבית, הרכב והטלפון שייכים למייסדים ולא לחברה, ולכן את ההוצאות האלה צריך להסדיר עם רואה חשבון."
  };
  var VAT_HELP = {
    "": "עד שתבחרו, החישוב הוא לפי עוסק מורשה.",
    exempt: "לא מקזזים מע״מ, ולכן כל הסכום ששולם נחשב להוצאה. התקרה לשנת 2026 היא מחזור של 122,833 ₪. לא כל עיסוק יכול להיות עוסק פטור: ייעוץ ניהולי או ארגוני והדרכת קבוצות עלולים לחייב עוסק מורשה, ובשותפות זה תלוי גם במשרד המע״מ. לבדוק עם רואה חשבון לפני הרישום. מי שבמסלול ״עוסק זעיר״ מקבל ניכוי אוטומטי של 30% מהמחזור במקום ההוצאות בפועל, ואז הרישום כאן משמש להשוואה בלבד.",
    licensed: "מקזזים מע״מ לפי חשבוניות מס, וההוצאה המוכרת היא הסכום שנשאר."
  };
  function bizType(S) { var v = S.form === "company" ? "" : R.VATS[S.vat || ""]; return [S.form ? R.FORMS[S.form] : "", S.vat ? v : ""].filter(Boolean).join(" · ") || "סוג העסק עוד לא נקבע"; }
  function viewers() { return people().filter(function (u) { return IDPortal.access(u).expenses; }).map(function (u) { return (u.fullNameHe || u.fullName) + (u.role === "CEO" ? " (מייסד)" : " (הנהלת חשבונות)"); }).join(", "); }
  function drawSettings() {
    var S = DB.settings;
    main.innerHTML = '<div class="head"><h1>הגדרות העסק</h1></div><form id="sform" class="form narrow"><label>צורת העסק<select name="form">' + opts(Object.keys(R.FORMS).map(function (k) { return [k, R.FORMS[k]]; }), S.form) + '</select><small id="fhelp">' + esc(FORM_HELP[S.form || ""]) + "</small></label>" +
      '<label id="vatbox"' + (S.form === "company" ? " hidden" : "") + '>מעמד במע״מ<select name="vat">' + opts(Object.keys(R.VATS).map(function (k) { return [k, R.VATS[k]]; }), S.vat) + '</select><small id="vhelp">' + esc(VAT_HELP[S.vat || ""]) + "</small></label>" +
      '<label>שם העסק בדו״ח<input name="name" maxlength="80" value="' + esc(S.name || "I&D Projects") + '"></label><label>מספר עוסק או ח״פ<input name="taxId" inputmode="numeric" maxlength="20" value="' + esc(S.taxId) + '"></label>' +
      '<label>תאריך פתיחת העסק<input type="date" name="opened" value="' + esc(S.opened) + '"><small>לפי אישור הפתיחה במע״מ. הוצאות מלפני התאריך הזה יסומנו לבדיקה, והמע״מ עליהן לא יקוזז אוטומטית.</small></label><button class="b">שמירה</button></form>' +
      '<section class="fineprint"><h2>איפה הנתונים נשמרים</h2><p>' + (EXStore.remote ? "ההוצאות וצילומי המסמכים נשמרים במאגר פרטי ב־GitHub. " + (EXStore.own ? "זה מאגר נפרד משאר נתוני הפורטל, ופותחים אותו באסימון גישה משלו. מי שאין לו את האסימון לא יכול לקרוא את הנתונים." : "זה אותו מאגר של שאר נתוני הפורטל, ולכן מי שיש לו אסימון גישה לפורטל יכול טכנית לקרוא את הקובץ עצמו.") : "הנתונים נשמרים רק בדפדפן הזה.") + "</p><h2>מי רואה את העמוד</h2><p>" + esc(viewers()) + ".</p><p>רק מייסד יכול לתת גישה לחשב/ת שכר או למנהל/ת חשבונות: ב־WorkDesk, תחת Management ואז People, לוחצים על העיפרון ליד הרשאות הפורטל של אותו אדם.</p></section>";
  }

  /* ---------- the form ---------- */
  var ICO = {
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    clip: '<svg class="mini" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5l-8.3 8.3a5 5 0 0 1-7-7L13 4.5a3.3 3.3 0 0 1 4.7 4.7l-8.3 8.3a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6"/></svg>'
  };
  var F = null;   // the open form: { e: entry, file: pending file, isNew }
  function openForm(e, isNew) {
    F = { e: Object.assign({}, e), file: null, isNew: isNew, busy: false };
    var d = $("dlg"); d.innerHTML = '<form id="eform" class="form" novalidate><header><h2>' + (isNew ? "הוצאה חדשה" : "עריכת הוצאה") + '</h2><button type="button" class="x" data-close aria-label="סגירה">✕</button></header><div class="fbody" id="fbody"></div><div class="fres" id="fres" aria-live="polite"></div><footer><button class="b" id="fsave">שמירה</button>' + (isNew ? "" : '<button type="button" class="b ghost" id="fcopy">שכפול</button><button type="button" class="b ghost danger" id="fdel">מחיקה</button>') + "</footer></form>";
    drawFields(); d.showModal(); d.scrollTop = 0;
  }
  function fld(label, ctl, help, cls) { return '<label class="' + (cls || "") + '">' + esc(label) + ctl + (help ? "<small>" + esc(help) + "</small>" : "") + "</label>"; }
  function inp(name, type, attr) { var v = F.e[name]; return '<input name="' + name + '" type="' + (type || "text") + '" value="' + esc(v) + '" ' + (attr || "") + ">"; }
  function dec(name, attr) { return inp(name, "text", 'inputmode="decimal" autocomplete="off" ' + (attr || "")); }
  function sel(name, list) { return '<select name="' + name + '">' + opts(list, F.e[name]) + "</select>"; }
  function chk(name, label) { return '<label class="check"><input type="checkbox" name="' + name + '"' + (F.e[name] ? " checked" : "") + "><span>" + esc(label) + "</span></label>"; }
  function drawFields() {
    var e = F.e, c = C.cat(e.cat), h = "";
    h += '<label class="wide">סוג ההוצאה<select name="cat"><option value="">לבחור סוג…</option>' + R.GROUPS.map(function (g) { return '<optgroup label="' + esc(g.name) + '">' + opts(R.CATS.filter(function (x) { return x.g === g.id; }).map(function (x) { return [x.id, x.name]; }), e.cat) + "</optgroup>"; }).join("") + "</select></label>";
    if (c) h += '<div class="how wide"><p>' + esc(c.how) + "</p>" + (c.check ? '<p class="chkp"><span class="tag chk">לבדיקה עם רו״ח</span> ' + esc(c.check) + "</p>" : "") + "</div>";
    else { $("fbody").innerHTML = h + '<p class="wide hint">אחרי בחירת הסוג יופיעו השדות וההסבר איך למלא אותם.</p>'; $("fres").innerHTML = ""; $("fsave").disabled = true; return; }
    $("fsave").disabled = false;
    if (c.options) h += fld(c.optLabel, sel("opt", c.options.map(function (o) { return [o.id, o.name]; })), "", "wide");
    if (c.rule === "asset") h += fld("סוג הציוד", sel("asset", [["", "לבחור…"]].concat(Object.keys(R.ASSETS).map(function (k) { return [k, R.ASSETS[k].name + " (" + R.ASSETS[k].rate + "% לשנה)"]; }))), e.asset && R.ASSETS[e.asset].why, "wide");
    h += fld("סכום כולל מע״מ", '<span class="amt">' + dec("amount") + sel("cur", [["ILS", "₪"], ["USD", "$"], ["EUR", "€"]]) + "</span>");
    if (e.cur !== "ILS") h += fld("שער המרה לשקל", dec("rate"), "השער היציג של בנק ישראל ביום החשבונית.");
    h += fld("תאריך המסמך", inp("date", "date", 'required'));
    h += fld("ספק", inp("supplier", "text", 'maxlength="80" list="sups" autocomplete="off"') + '<datalist id="sups">' + suppliers().map(function (s) { return '<option value="' + esc(s) + '">'; }).join("") + "</datalist>");
    if (c.who) h += fld(c.whoLabel, inp("who", "text", 'maxlength="80"'));
    if (c.trip) h += fld("שם הנסיעה", inp("trip", "text", 'maxlength="80" placeholder="לדוגמה: כנס ברלין, מאי"'), "אותו שם בכל ההוצאות של הנסיעה.");
    if (c.nights) h += fld("מספר לילות", inp("nights", "number", 'min="1" step="1" inputmode="numeric"'));
    if (c.days) h += fld("מספר ימים", inp("days", "number", 'min="1" step="1" inputmode="numeric"'));
    if ((c.usd || c.rule === "gift" && e.abroad) && e.cur !== "USD") h += fld("שער הדולר", dec("usd"), "התקרה נקבעת בדולרים, ולכן צריך את השער היציג באותו יום.");
    if (c.rule === "bizpct") h += fld(c.bizLabel, inp("biz", "number", 'min="0" max="100" inputmode="numeric" placeholder="' + c.def + '"'));
    if (c.rule === "asset") h += fld("חלק השימוש לעסק (%)", inp("biz", "number", 'min="0" max="100" inputmode="numeric" placeholder="100"')) + fld("תחילת שימוש", inp("inUse", "date"), "אם ריק, לפי תאריך המסמך.");
    if (c.vat === "mix") h += fld("שימוש לצורך קיזוז מע״מ", sel("use", [["", "רק לעסק (כל המע״מ)"], ["main", "בעיקר לעסק (שני שלישים)"], ["minor", "בעיקר פרטי (רבע)"]]));
    if (c.vat === "mixcar") h += fld("שימוש ברכב לצורך קיזוז מע״מ", sel("use", [["main", "בעיקר לעסק (שני שלישים)"], ["minor", "בעיקר פרטי (רבע)"]]));
    if (c.abroad) h += chk("abroad", "המתנה ניתנה בחו״ל");
    if (c.rule === "phone") h += chk("staff", "הטלפון ניתן על ידי העסק לעובד שכיר");
    if (c.rule === "lodgeIL") h += chk("far", "במרחק 100 ק״מ ויותר מהבית ומהמשרד, או לצורך כנס מקצועי");
    if (c.dear) h += chk("dear", "מדינה שברשימת היקרות (תקרה גבוהה ב־25%), למשל גרמניה, בריטניה, צרפת");
    h += fld("סוג המסמך", sel("doc", Object.keys(R.DOCS).map(function (k) { return [k, R.DOCS[k]]; })), e.doc === "none" ? "ההוצאה תישמר, אבל תיספר רק אחרי שיהיה מסמך." : C.taxDoc(e) ? "" : "מע״מ מקזזים רק לפי חשבונית מס.");
    if (e.doc !== "none") h += fld("מספר המסמך", inp("docNo", "text", 'maxlength="40"'));
    h += '<div id="alloc" class="wide"></div>';
    h += '<div class="wide filebox"><span class="lbl">צילום או קובץ</span><span id="fstate"></span><label class="b ghost pick">' + ICO.clip + '<span id="fpick"></span><input type="file" id="ffile" accept="image/*,application/pdf"></label></div>';
    h += fld("מי שילם", sel("paid", [["biz", "חשבון העסק"]].concat(people().map(function (u) { return [u.id, (u.fullNameHe || u.fullName) + " (מהכיס)"]; }))));
    h += fld("הערות", inp("note", "text", 'maxlength="300"'));
    h += chk("refund", "זהו זיכוי או החזר כספי");
    h += '<details class="wide adv"' + (e.vat !== "" && e.vat != null || e.fix || e.fixVat ? " open" : "") + '><summary>תיקון ידני של החישוב</summary><div class="grid">' + (C.taxDoc(e) ? fld("סכום המע״מ בחשבונית (₪)", dec("vat"), "ריק: מחושב לפי שיעור המע״מ.") : "") +
      fld("אחוז הכרה לפי רואה החשבון", inp("fix", "number", 'min="0" max="100" inputmode="numeric"'), "ריק: לפי הכלל.") + fld("אחוז קיזוז מע״מ לפי רואה החשבון", inp("fixVat", "number", 'min="0" max="100" inputmode="numeric"'), "ריק: לפי הכלל.") + "</div></details>";
    $("fbody").innerHTML = h; fileState(); drawResult();
  }
  function suppliers() { var s = {}; DB.entries.forEach(function (e) { if (e.supplier) s[e.supplier] = 1; }); return Object.keys(s).sort(); }
  function fileState() {
    var e = F.e;
    $("fstate").innerHTML = F.file ? esc(F.file.name) : e.file ? '<button type="button" class="linkb" id="fview">הצגת המסמך</button>' : "";
    $("fpick").textContent = F.file || e.file ? "החלפה" : "צילום או בחירת קובץ";
  }
  function drawResult() {
    var e = clean(F.e), others = DB.entries.filter(function (x) { return x.id !== e.id; }), need = C.needsAllocation(e), box = $("alloc");
    if (need && !box.firstChild) box.innerHTML = fld("מספר הקצאה", inp("alloc", "text", 'maxlength="30" inputmode="numeric"'), "חשבונית מס בסכום כזה מחייבת מספר הקצאה כדי לקזז את המע״מ. אם הוא לא מופיע בחשבונית, מבקשים מהספק.");
    if (!need) box.innerHTML = "";
    if (!(+e.amount > 0) || !e.date) { $("fres").innerHTML = '<span class="hint">ממלאים סכום ותאריך כדי לראות כמה מוכר.</span>'; return; }
    var r = C.all(others.concat([e]), DB.settings)[e.id], rec = r.blocked ? r.pending : r.rec;
    $("fres").innerHTML = '<div class="rline"><span>' + (r.asset ? "פחת מוכר ב־" + e.date.slice(0, 4) : "מוכר למס הכנסה") + " <b>" + nis(rec, 1) + "</b></span><span>מע״מ לקיזוז <b>" + nis(r.vatDed, 1) + "</b></span></div>" +
      (r.need.length ? '<p class="need">' + (r.blocked ? "ייספר אחרי שיושלם: " : "חסר: ") + esc(r.need.join(", ")) + "</p>" : "") + (r.notes.length ? "<p>" + esc(r.notes.join(" · ")) + "</p>" : "");
  }
  var NUMS = ["amount", "rate", "usd", "vat"];
  function clean(e) {
    var o = {}; Object.keys(e).forEach(function (k) { var v = e[k]; if (typeof v === "string") v = v.trim(); if (NUMS.indexOf(k) >= 0 && typeof v === "string") v = v.replace(/[,\s₪$€]/g, ""); if (v !== "" && v != null && v !== false) o[k] = v; });
    var c = C.cat(o.cat); if (c && c.options) o.opt = C.option(c, o).id;
    return o;
  }
  function setField(t) {
    var e = F.e, k = t.name; if (!k) return;
    e[k] = t.type === "checkbox" ? t.checked : t.value;
    if (k === "cat") { var c = C.cat(e.cat); e.opt = c && c.options ? c.options[0].id : ""; e.use = c && c.vat === "mixcar" ? "main" : ""; if (F.isNew && c) { e.doc = c.doc || "taxrec"; if (c.doc === "foreign" && e.cur === "ILS") e.cur = "USD"; } }
    if (["cat", "cur", "doc", "asset", "abroad"].indexOf(k) >= 0) { drawFields(); var n = document.querySelector('#eform [name="' + k + '"]'); if (n) n.focus(); } else drawResult();
  }
  /* photos are reduced to a readable JPEG; PDFs are kept as they are */
  function readFile(f) {
    function b64(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1]); }; r.onerror = no; r.readAsDataURL(blob); }); }
    if (f.type === "application/pdf") { if (f.size > 8e6) return Promise.reject(new Error("הקובץ גדול מ־8MB. נסו לצלם את החשבונית במקום.")); return b64(f).then(function (b) { return { name: f.name, ext: "pdf", b64: b }; }); }
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement("canvas"); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
        var x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
        ok({ name: f.name, ext: "jpg", b64: cv.toDataURL("image/jpeg", .8).split(",")[1] });
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error("אי אפשר לקרוא את הקובץ. אפשר לצרף תמונה או PDF.")); }; im.src = u;
    });
  }
  function submit() {
    if (F.busy) return;
    var e = clean(F.e);
    if (!e.cat) return toast("צריך לבחור סוג הוצאה", true);
    if (!(+e.amount > 0)) { toast("צריך למלא סכום גדול מאפס", true); document.querySelector('#eform [name="amount"]').focus(); return; }
    if (!/^\d{4}-\d\d-\d\d$/.test(e.date || "") || e.date < "2000") { toast("צריך למלא תאריך", true); document.querySelector('#eform [name="date"]').focus(); return; }
    var form = F, btn = $("fsave"); form.busy = true; btn.disabled = true; btn.textContent = "שומר…";
    var up = form.file ? EXStore.putFile("receipts/" + e.date.slice(0, 4) + "/" + e.id + "-" + Date.now().toString(36) + "." + form.file.ext, form.file.b64) : Promise.resolve(e.file);
    up.then(function (path) {
      if (path) { e.file = path; form.e.file = path; form.file = null; }
      e.by = USER.id; e.updated = new Date().toISOString(); if (!e.created) e.created = e.updated;
      return save(function (d) { var i = d.entries.map(function (x) { return x.id; }).indexOf(e.id); if (i >= 0) d.entries[i] = e; else d.entries.push(e); }, "ההוצאה נשמרה");
    }).then(function () { view.year = +e.date.slice(0, 4); if (view.tab === "rules") view.tab = "list"; $("dlg").close(); draw(); }, function (x) { form.busy = false; btn.disabled = false; btn.textContent = "שמירה"; toast("השמירה נכשלה: " + x.message, true); });
  }
  function viewFile() {
    toast("טוען את המסמך…");
    EXStore.getFile(F.e.file).then(function (b) {
      var u = URL.createObjectURL(b), v = $("viewer"); $("toast").className = "toast";
      v.innerHTML = '<header><h2>מסמך</h2><button type="button" class="x" data-close aria-label="סגירה">✕</button></header>' + (b.type === "application/pdf" ? "" : '<img alt="צילום המסמך" src="' + u + '">') + '<p><a class="b" target="_blank" rel="noopener" href="' + u + '">פתיחה בחלון נפרד</a></p>';
      v.onclose = function () { setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }; v.showModal();
    }).catch(function (x) { toast("המסמך לא נטען: " + x.message, true); });
  }

  /* ---------- events ---------- */
  function blank(cat) { return { id: uid(), date: today, cur: "ILS", doc: "taxrec", paid: "biz", cat: cat || "", amount: "" }; }
  function startNew(cat) { openForm(blank(""), true); if (cat) { F.e.cat = cat; setField({ name: "cat", value: cat }); } }
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("button,a"); if (!t) return;
    if (t.dataset.tab) go(t.dataset.tab);
    else if (t.dataset.go) go(t.dataset.go);
    else if (t.dataset.new != null) startNew(t.dataset.new);
    else if (t.dataset.edit) openForm(entry(t.dataset.edit), false);
    else if (t.dataset.close != null) t.closest("dialog").close();
    else if (t.id === "fview") viewFile();
    else if (t.id === "fcopy") { var e = Object.assign({}, F.e, { id: uid(), date: today }); ["file", "docNo", "alloc", "created", "updated", "by"].forEach(function (k) { delete e[k]; }); $("dlg").close(); openForm(e, true); toast("נוצר עותק. מעדכנים תאריך ומספר מסמך ושומרים"); }
    else if (t.id === "fdel") { if (t.dataset.sure) { var id = F.e.id; t.disabled = true; save(function (d) { d.entries = d.entries.filter(function (x) { return x.id !== id; }); }, "ההוצאה נמחקה").then(function () { $("dlg").close(); }, function (x) { t.disabled = false; toast("המחיקה נכשלה: " + x.message, true); }); } else { t.dataset.sure = 1; t.textContent = "ללחוץ שוב למחיקה"; } }
    else if (t.id === "print") { var old = document.title; document.title = "ID-Projects-expenses-" + range()[0] + "-" + range()[1]; window.print(); setTimeout(function () { document.title = old; }, 1500); }
    else if (t.id === "csv") csv();
  });
  document.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (ev.target.id === "eform") submit();
    if (ev.target.id === "tform") { var tb = ev.target.querySelector("button"), tv = ev.target.elements.token.value.trim(); if (!tv) return; tb.disabled = true; EXStore.setToken(tv).then(start, function (x) { tb.disabled = false; toast(x.message, true); }); }
    if (ev.target.id === "sform") { var o = {}; new FormData(ev.target).forEach(function (v, k) { o[k] = String(v).trim(); }); save(function (d) { Object.assign(d.settings, o); }, "ההגדרות נשמרו").catch(function (x) { toast("השמירה נכשלה: " + x.message, true); }); }
  });
  document.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t.id === "q") { view.q = t.value; drawRows(); } else if (t.id === "cq") { view.cq = t.value; drawCats(); }
    else if (t.closest("#eform") && t.type !== "file" && t.tagName !== "SELECT" && t.type !== "checkbox") setField(t);
  });
  document.addEventListener("change", function (ev) {
    var t = ev.target, id = t.id;
    if (id === "year") { view.year = +t.value; draw(); } else if (id === "only") { view.only = t.value; drawRows(); }
    else if (id === "rkind") { rep.kind = t.value; var m = +today.slice(5, 7); rep.part = rep.kind === "two" ? Math.ceil(m / 2) : m; draw(); }
    else if (id === "ryear") { rep.year = +t.value; draw(); } else if (id === "rpart") { rep.part = +t.value; draw(); }
    else if (id === "rfrom" && t.value) { rep.from = t.value; draw(); } else if (id === "rto" && t.value) { rep.to = t.value; draw(); }
    else if (t.name === "form" && t.closest("#sform")) { $("fhelp").textContent = FORM_HELP[t.value]; $("vatbox").hidden = t.value === "company"; }
    else if (t.name === "vat" && t.closest("#sform")) $("vhelp").textContent = VAT_HELP[t.value];
    else if (id === "ffile") { if (t.files[0]) { var form = F; $("fstate").textContent = "מכין את הקובץ…"; readFile(t.files[0]).then(function (f) { form.file = f; if (F === form) fileState(); }, function (x) { if (F === form) fileState(); toast(x.message, true); }); } }
    else if (t.closest("#eform") && (t.tagName === "SELECT" || t.type === "checkbox")) setField(t);
  });

  /* ---------- start ---------- */
  USER = IDPortal.gate("expenses"); document.documentElement.lang = "he"; document.documentElement.dir = "rtl";
  if (!USER) return;
  $("shell").hidden = false; $("who").textContent = USER.fullNameHe || USER.fullName || "";
  main.innerHTML = '<p class="none">טוען…</p>';
  function start() {
    return EXStore.ready().then(reload).then(function () { $("tabs").hidden = false; }).catch(function (e) {
      $("tabs").hidden = !!e.token;
      main.innerHTML = e.token ? '<form id="tform" class="form narrow"><div><h1>כניסה להוצאות</h1><p>' + esc(e.message) + '</p></div><label>אסימון גישה<input name="token" type="password" autocomplete="off" required><small>האסימון נשמר רק במכשיר הזה. מקבלים אותו מדני או מינון. זה לא האסימון של הפורטל.</small></label><button class="b">כניסה</button></form>'
        : '<div class="empty"><h2>הנתונים לא נטענו</h2><p>' + esc(e.message) + "</p></div>";
    });
  }
  start();
})();
