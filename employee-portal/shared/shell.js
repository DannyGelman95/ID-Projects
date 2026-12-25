/* =====================================================================
   I&D Projects portal shell — the slim app rail every page shares.
   Logo (back to the Employee Portal), one coloured icon per app, a refresh
   button, Settings and Sign out. It appears once someone is signed in; on
   the sign-in page there is only a refresh button.
   Settings (language, theme, density, text size, motion, home page
   widgets) are kept in this browser under "idp-portal-prefs".
   Needs shared/portal.js to be loaded first.
   ===================================================================== */
(function () {
  "use strict";
  if (typeof IDPortal === "undefined") return;
  var G = IDPortal, PREF_KEY = "idp-portal-prefs", THEME_KEY = "idp-workdesk-theme";
  var script = document.currentScript, ROOT = script && script.src ? script.src.replace(/shared\/shell\.js.*$/, "") : "";
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function t(en, he) { return G.t(en, he); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- preferences ---------- */
  var DEF = { density: "comfortable", size: "normal", calm: 0, birthdays: 1 };
  function prefs() { var o = {}; try { o = JSON.parse(get(PREF_KEY) || "{}") || {}; } catch (e) {} var r = {}; for (var k in DEF) r[k] = o[k] === undefined ? DEF[k] : o[k]; return r; }
  function setPref(k, v) { var p = prefs(); p[k] = v; put(PREF_KEY, JSON.stringify(p)); applyPrefs(); }
  function applyPrefs() {
    var p = prefs(), c = document.documentElement.classList;
    c.toggle("gp-compact", p.density === "compact"); c.toggle("gp-large", p.size === "large"); c.toggle("gp-calm", !!+p.calm);
    c.toggle("gp-no-birthdays", !+p.birthdays);
  }
  applyPrefs();

  /* ---------- the apps ---------- */
  var ic = {
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    /* the five apps: a line drawing with one tinted part. The home page's cards use these same drawings (IDPortal.appIcon) */
    wd: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".26"/><path d="M12 6.8V12l3.6 2.2"/>',
    tk: '<rect x="3" y="3.5" width="7.5" height="17" rx="2.2" fill="currentColor" fill-opacity=".26"/><rect x="13.5" y="3.5" width="7.5" height="9.5" rx="2.2"/><path d="m13.8 18.3 2.2 2.2 4.6-4.6"/>',
    kb: '<path d="M12 6.3C10 4.7 7 4 3.6 4.2A.6.6 0 0 0 3 4.8v12.6c0 .3.3.6.6.6 3.4-.2 6.4.5 8.4 2z" fill="currentColor" fill-opacity=".26"/><path d="M12 6.3c2-1.6 5-2.3 8.4-2.1.3 0 .6.3.6.6v12.6c0 .3-.3.6-.6.6-3.4-.2-6.4.5-8.4 2"/><path d="M15.3 9.3c.9-.3 1.7-.5 2.6-.6M15.3 13c.9-.3 1.7-.5 2.6-.6"/>',
    hr: '<circle cx="9" cy="7.6" r="3.6" fill="currentColor" fill-opacity=".26"/><path d="M2.5 20c.3-3.9 3-6 6.5-6s6.2 2.1 6.5 6z" fill="currentColor" fill-opacity=".26"/><path d="M15.6 4.2a3.6 3.6 0 0 1 0 6.8M18.3 14.7c1.9.9 3 2.7 3.2 5.3"/>',
    ex: '<path d="M4.5 4.7A1.7 1.7 0 0 1 6.2 3h11.6a1.7 1.7 0 0 1 1.7 1.7V21l-2.5-1.7-2.5 1.7-2.5-1.7L9.5 21 7 19.3 4.5 21z" fill="currentColor" fill-opacity=".26"/><path d="M8.5 8h7M8.5 11.7h7M8.5 15.4h3.5"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.3-4.2L4 9M4 4v5h5M4 13a8 8 0 0 0 14.3 4.2L20 15M20 20v-5h-5"/>',
    out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  function svg(p, cls) { return '<svg class="' + (cls || "gs-i") + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>"; }
  function lbl(s) { return '<span class="gs-lbl">' + esc(s) + "</span>"; }
  var APPS = [
    { id: "home", c: "#EEF1FF", en: "Employee Portal", he: "פורטל העובדים", url: "index.html", key: null },
    { id: "wd", c: "#8FA2FF", en: "WorkDesk", he: "WorkDesk", url: "index.html#/workdesk", key: "workdesk" },
    { id: "tk", c: "#8FA2FF", en: "Taskana", he: "Taskana", url: "taskana/index.html", key: "taskana" },
    { id: "kb", c: "#8FA2FF", en: "Knowledge Base", he: "מאגר ידע", url: "kb/index.html", key: "kb" },
    { id: "hr", c: "#8FA2FF", en: "Human Resources", he: "משאבי אנוש", url: "hr/index.html", key: "hr" },
    { id: "ex", c: "#8FA2FF", en: "Business Expenses", he: "הוצאות העסק", url: "expenses/index.html", key: "expenses" }
  ];
  function here() {
    var p = location.pathname;
    if (/\/taskana\//.test(p)) return "tk"; if (/\/kb\//.test(p)) return "kb";
    if (/\/hr\//.test(p)) return "hr"; if (/\/expenses\//.test(p)) return "ex";
    return /^#\/workdesk/.test(location.hash) ? "wd" : "home";
  }
  function allowed(a, acc) { if (!a.key) return true; var v = acc[a.key]; return v === true || (v && v !== "none"); }
  function urlOf(a) { return ROOT + a.url; }

  /* ---------- styles ---------- */
  var css = [
    "html.gs-on body{padding-inline-start:68px !important}",
    /* what the rail already offers isn't repeated in the page's own bar */
    "html.gs-on .topbar .iconlink,html.gs-on #to-portal,html.gs-on #refresh-btn,html.gs-on .topbar a.iconbtn[href^=kb]{display:none !important}",
    "html.gs-on .topbar .wordmark svg,html.gs-on .topbar .brand>svg,html.gs-on .hubtop .brand>svg,html.gs-on .mtop>svg,html.gs-on .side .brand>svg{display:none}",
    ".gs-rail{position:fixed;inset-block:0;inset-inline-start:0;width:68px;background:#0E1222;color:#EEF1FF;display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 0;z-index:900;font-family:'Heebo',system-ui,sans-serif;box-shadow:inset -1px 0 0 rgba(255,255,255,.06)}",
    "[dir=rtl] .gs-rail{box-shadow:inset 1px 0 0 rgba(255,255,255,.06)}",
    ".gs-rail a,.gs-rail button{position:relative;width:44px;height:44px;border-radius:13px;border:0;background:transparent;color:var(--c,#EEF1FF);display:grid;place-items:center;cursor:pointer;text-decoration:none;padding:0}",
    ".gs-rail a:hover,.gs-rail button:hover{background:rgba(255,255,255,.1)}",
    ".gs-rail a[aria-current=page]{background:#2B4BF2;color:#fff}",
    ".gs-rail a.gs-logo[aria-current=page]{background:transparent}",
    ".gs-rail .gs-i{width:24px;height:24px}",
    ".gs-rail .gs-logo{width:48px;height:48px;margin-bottom:8px}.gs-rail .gs-logo svg{width:38px;height:38px}",
    ".gs-rail .gs-sp{flex:1}",
    ".gs-rail .off{opacity:.4}",
    ".gs-rail [data-gstip]:hover::after,.gs-rail [data-gstip]:focus-visible::after{content:attr(data-gstip);position:absolute;inset-inline-start:56px;top:50%;transform:translateY(-50%);background:#070A16;color:#fff;font-size:12.5px;font-weight:600;padding:5px 10px;border-radius:8px;white-space:nowrap;pointer-events:none;box-shadow:0 6px 18px rgba(0,0,0,.35)}",
    ".gs-rail :focus-visible{outline:2px solid #2B4BF2;outline-offset:2px}",
    ".gs-rail .gs-spin svg{animation:gs-spin .6s linear}",
    "@keyframes gs-spin{to{transform:rotate(360deg)}}",
    ".gs-fab{position:fixed;inset-block-start:10px;inset-inline-end:10px;z-index:900;width:38px;height:38px;border-radius:11px;border:1px solid rgba(128,140,160,.45);background:rgba(255,255,255,.85);color:#0E1222;display:grid;place-items:center;cursor:pointer;padding:0}",
    ":root[data-theme=dark] .gs-fab{background:rgba(20,27,39,.9);color:#EEF1FF}",
    ".gs-fab svg{width:18px;height:18px}.gs-fab.gs-spin svg{animation:gs-spin .6s linear}",
    ".gs-lbl{display:none}",
    ".gs-menu{display:none}",
    /* phones: the rail is a labelled drawer, opened from the apps button at the start of the top bar */
    "@media (max-width:860px){html.gs-on body{padding-inline-start:0 !important}",
    ".gs-rail{width:min(280px,82vw);align-items:stretch;gap:4px;padding:max(14px,env(safe-area-inset-top)) 12px max(14px,env(safe-area-inset-bottom));overflow-y:auto;visibility:hidden;transform:translateX(-100%);transition:transform .22s cubic-bezier(.2,.7,.2,1),visibility .22s}[dir=rtl] .gs-rail{transform:translateX(100%)}html.gs-open .gs-rail{transform:none;visibility:visible}",
    ".gs-rail a,.gs-rail button,.gs-rail .gs-logo{width:auto;height:auto;min-height:48px;display:flex;align-items:center;gap:14px;padding:0 12px;text-align:start;font:600 15px 'Heebo',system-ui,sans-serif}.gs-rail .gs-logo{padding:0 8px;margin-bottom:10px;font-size:16px;font-weight:700}",
    ".gs-rail .gs-i,.gs-rail .gs-logo svg{flex:none}.gs-rail .gs-lbl{display:block;color:#EEF1FF}.gs-rail [data-gstip]::after{display:none !important}",
    ".gs-menu{display:grid;position:fixed;inset-block-start:max(10px,calc(env(safe-area-inset-top) + 2px));inset-inline-start:calc(10px + env(safe-area-inset-left));z-index:61;width:42px;height:42px;border-radius:12px;border:0;background:transparent;color:#fff;place-items:center;cursor:pointer;padding:0}body:has(#app .side) .gs-menu{background:#0E1222;z-index:30}.gs-menu:active{background:rgba(255,255,255,.14)}.gs-menu:focus-visible{outline:2px solid #8FA2FF;outline-offset:-2px}.gs-menu svg{width:23px;height:23px}",
    "html.gs-on .topbar:not(:has(.topbar-in)),html.gs-on .topbar-in,html.gs-on .hubtop,html.gs-on .mtop,html.gs-on .top:not(ol){padding-inline-start:calc(60px + env(safe-area-inset-left)) !important}html.gs-on .topbar-in .search{margin-inline-start:-46px}",
    ".gs-scrim{position:fixed;inset:0;background:rgba(10,16,28,.5);z-index:899}}",
    /* settings dialog */
    "dialog.gs-dlg{border:0;border-radius:20px;padding:0;width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--panel,var(--card,var(--surface,#fff)));color:var(--ink,#0E1222);box-shadow:0 30px 80px -20px rgba(0,0,0,.45);font-family:'Heebo',system-ui,sans-serif;font-size:14.5px;overflow:auto;z-index:1000}",
    "dialog.gs-dlg::backdrop{background:rgba(10,16,28,.5)}",
    ".gs-dlg h2{margin:0;font-size:19px;font-weight:700;padding:18px 22px 4px}",
    ".gs-dlg h3{margin:0;padding:14px 22px 2px;font-size:13px;color:var(--muted,#5A6178);font-weight:700}",
    ".gs-row{display:flex;align-items:center;gap:14px;padding:11px 22px;border-bottom:1px solid rgba(128,140,160,.18)}",
    ".gs-row .gs-t{flex:1;display:flex;flex-direction:column;line-height:1.35}.gs-row small{color:var(--muted,#5A6178)}",
    ".gs-seg{display:inline-flex;border:1px solid rgba(128,140,160,.4);border-radius:11px;overflow:hidden}",
    ".gs-seg button{border:0;background:transparent;color:inherit;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}",
    ".gs-seg button[aria-pressed=true]{background:#2B4BF2;color:#fff}",
    ".gs-sw{width:40px;height:23px;border-radius:999px;background:rgba(128,140,160,.45);border:0;position:relative;cursor:pointer;padding:0}",
    ".gs-sw::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:17px;height:17px;border-radius:50%;background:#fff;transition:transform .15s}",
    ".gs-sw[aria-checked=true]{background:#2B4BF2}.gs-sw[aria-checked=true]::after{transform:translateX(17px)}[dir=rtl] .gs-sw[aria-checked=true]::after{transform:translateX(-17px)}",
    ".gs-foot{display:flex;gap:8px;justify-content:space-between;padding:14px 22px 18px;flex-wrap:wrap}",
    ".gs-btn{border:1px solid rgba(128,140,160,.45);background:transparent;color:inherit;border-radius:11px;padding:8px 15px;font:inherit;font-weight:600;font-size:13.5px;cursor:pointer}",
    ".gs-btn.pri{background:#2B4BF2;border-color:#2B4BF2;color:#fff}",
    /* the preferences themselves */
    "html.gp-large{zoom:1.1}",
    "html.gp-calm *,html.gp-calm *::before,html.gp-calm *::after{transition:none !important;animation:none !important}",
    "html.gp-no-birthdays #home-birthdays{display:none !important}",
    "html.gp-compact table td,html.gp-compact table th{padding-block:5px !important}",
    "html.gp-compact .card,html.gp-compact .panel{--gp-d:1}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- the logo ---------- */
  var MARK = '<svg viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10.00" fill="#2B4BF2"/><path transform="translate(5.76 22.89) scale(0.01397)" fill="#FFFFFF" d="M94.75 0.0Q84.125 0.0 76.875 -7.25Q69.625 -14.5 69.625 -25.125V-674.875Q69.625 -685.5 76.875 -692.75Q84.125 -700.0 94.75 -700.0H229.375Q240 -700 247.25 -692.75Q254.5 -685.5 254.5 -674.875V-25.125Q254.5 -14.5 247.25 -7.25Q240 0 229.375 0.0Z M613.75 10.0Q536 10 478.5 -14.375Q421.0 -38.75 389.5625 -84.9375Q358.125 -131.125 358.125 -194.625Q358.125 -237.875 374.875 -272.0625Q391.625 -306.25 422.125 -334.0Q452.625 -361.75 493.375 -385.0Q454.875 -426.5 438.25 -462.1875Q421.625 -497.875 421.625 -533.75Q421.625 -580.875 446.0 -620.625Q470.375 -660.375 518.9375 -685.1875Q567.5 -710.0 639.375 -710.0Q706 -710 752.1875 -685.875Q798.375 -661.75 822.75 -622.3125Q847.125 -582.875 847.125 -536.875Q847.125 -496.5 829.625 -464.5625Q812.125 -432.625 780.8125 -406.5Q749.5 -380.375 708.25 -356.125L826.75 -237.25Q834.25 -250.0 849.375 -277.875Q864.5 -305.75 878.0 -351.5Q881.25 -366.0 898.75 -366.0H1000.25Q1009 -366 1014.375 -360.625Q1019.75 -355.25 1019.75 -346.5Q1019.375 -327.875 1010.0625 -302.5625Q1000.75 -277.25 985.6875 -248.8125Q970.625 -220.375 952.9375 -193.9375Q935.25 -167.5 918.375 -146.0L1029.5 -32.5Q1036.625 -25.375 1036.625 -17.75Q1036.625 -10.0 1031.625 -5.0Q1026.625 0.0 1017.875 0.0H882.125Q872.125 0.0 866.25 -3.3125Q860.375 -6.625 856 -10L811.375 -52.75Q770.25 -20.25 721.8125 -5.125Q673.375 10.0 613.75 10.0ZM613.75 -116.875Q643.125 -116.875 669.4375 -125.75Q695.75 -134.625 717.25 -154.0L583.5 -287.0Q556.625 -272.75 537.3125 -251.5625Q518.0 -230.375 518.0 -201.5Q518.0 -175.375 531.875 -156.3125Q545.75 -137.25 567.6875 -127.0625Q589.625 -116.875 613.75 -116.875ZM622.75 -447.625Q645.625 -459.5 664.0 -471.5625Q682.375 -483.625 692.9375 -498.625Q703.5 -513.625 703.5 -531.875Q703.5 -559.125 685.25 -575.5Q667.0 -591.875 638.75 -591.875Q613.5 -591.875 593.75 -575.6875Q574.0 -559.5 574.0 -531.25Q574.0 -519.375 578.5 -507.0625Q583.0 -494.75 594.0 -480.4375Q605.0 -466.125 622.75 -447.625Z M1140.75 0.0Q1130.125 0.0 1122.875 -7.25Q1115.625 -14.5 1115.625 -25.125V-674.5Q1115.625 -685.5 1122.875 -692.75Q1130.125 -700.0 1140.75 -700.0H1400.625Q1499.125 -700.0 1567.875 -668.6875Q1636.625 -637.375 1674.0 -576.5625Q1711.375 -515.75 1713.625 -426.875Q1715.25 -383.125 1715.25 -349.875Q1715.25 -316.625 1713.625 -274.125Q1710.375 -180.875 1674.75 -119.9375Q1639.125 -59.0 1571.6875 -29.5Q1504.25 0.0 1405.625 0.0ZM1295.5 -144.375H1400.625Q1444.375 -144.375 1472.75 -157.75Q1501.125 -171.125 1515.6875 -200.1875Q1530.25 -229.25 1531.25 -276.0Q1532.875 -305.375 1533.1875 -328.1875Q1533.5 -351.0 1533.1875 -373.9375Q1532.875 -396.875 1531.25 -425.0Q1529.25 -492.5 1495.5625 -524.0625Q1461.875 -555.625 1395.625 -555.625H1295.5Z"/></svg>';

  /* ---------- refresh ---------- */
  function refresh(btn) { if (btn) btn.classList.add("gs-spin"); setTimeout(function () { if (typeof window.refreshApp === "function") window.refreshApp(); else location.reload(); }, 350); }

  /* ---------- the rail ---------- */
  var rail = null, fab = null, menuBtn = null, scrim = null, lastKey = "", dlg = null;
  function build() {
    var u = G.sessionUser && G.sessionUser(), acc = u ? G.access(u) : null;
    var key = (u ? u.id || u.email : "-") + "|" + G.lang() + "|" + here() + "|" + (acc ? JSON.stringify(acc) : "");
    if (key === lastKey) return; lastKey = key;
    if (!u) { clearRail(); if (!fab) { fab = document.createElement("button"); fab.className = "gs-fab"; fab.type = "button"; fab.innerHTML = svg(ic.refresh, ""); fab.onclick = function () { refresh(fab); }; document.body.appendChild(fab); }
      fab.title = fab.setAttribute("aria-label", t("Refresh", "רענון")) || t("Refresh", "רענון"); return; }
    if (fab) { fab.remove(); fab = null; }
    var cur = here(), h = "";
    APPS.forEach(function (a) {
      var ok = allowed(a, acc), name = t(a.en, a.he);
      if (a.id === "home") h += '<a class="gs-logo" href="' + esc(urlOf(a)) + '" data-gstip="' + esc(t("Back to the Employee Portal", "חזרה לפורטל העובדים")) + '" aria-label="' + esc(t("I&D Projects Employee Portal, home", "פורטל העובדים של I&D Projects, דף הבית")) + '"' + (cur === "home" ? ' aria-current="page"' : "") + ">" + MARK + lbl(name) + "</a>";
      else if (ok) h += '<a href="' + esc(urlOf(a)) + '" style="--c:' + a.c + '" data-gstip="' + esc(name) + '" aria-label="' + esc(name) + '"' + (cur === a.id ? ' aria-current="page"' : "") + ">" + svg(ic[a.id]) + lbl(name) + "</a>";
      else h += '<button type="button" class="off" style="--c:' + a.c + '" data-gstip="' + esc(name + " · " + t("no access", "אין הרשאה")) + '" aria-label="' + esc(name + ", " + t("no access", "אין הרשאה")) + '" aria-disabled="true">' + svg(ic.lock) + lbl(name) + "</button>";
    });
    h += '<span class="gs-sp"></span>';
    h += '<button type="button" id="gs-rf" data-gstip="' + esc(t("Refresh", "רענון")) + '" aria-label="' + esc(t("Refresh", "רענון")) + '">' + svg(ic.refresh) + lbl(t("Refresh", "רענון")) + "</button>";
    h += '<button type="button" id="gs-set" data-gstip="' + esc(t("Settings", "הגדרות")) + '" aria-label="' + esc(t("Settings", "הגדרות")) + '">' + svg(ic.gear) + lbl(t("Settings", "הגדרות")) + "</button>";
    h += '<button type="button" id="gs-out" data-gstip="' + esc(t("Log out", "התנתקות")) + '" aria-label="' + esc(t("Log out", "התנתקות")) + '">' + svg(ic.out) + lbl(t("Log out", "התנתקות")) + "</button>";
    if (!rail) { rail = document.createElement("nav"); rail.className = "gs-rail"; document.body.appendChild(rail); }
    rail.setAttribute("aria-label", t("Apps", "יישומים")); rail.innerHTML = h; document.documentElement.classList.add("gs-on");
    rail.querySelector("#gs-rf").onclick = function () { refresh(this); };
    rail.querySelector("#gs-set").onclick = function () { shut(); openSettings(); };
    rail.querySelector("#gs-out").onclick = function () { var same = here() === "home" || here() === "wd"; G.signOut(ROOT); if (same) setTimeout(function () { location.reload(); }, 60); };
    rail.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { document.documentElement.classList.remove("gs-open"); if (scrim) { scrim.remove(); scrim = null; } setTimeout(function () { lastKey = ""; build(); }, 50); }); });
    if (!menuBtn) { menuBtn = document.createElement("button"); menuBtn.type = "button"; menuBtn.className = "gs-menu"; menuBtn.innerHTML = svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2.2" fill="currentColor"/><rect x="13.5" y="3.5" width="7" height="7" rx="2.2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2.2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2.2"/>', "");
      menuBtn.onclick = function () { var o = document.documentElement.classList.toggle("gs-open"); if (o) { scrim = document.createElement("div"); scrim.className = "gs-scrim"; scrim.onclick = function () { document.documentElement.classList.remove("gs-open"); scrim.remove(); scrim = null; }; document.body.appendChild(scrim); } else if (scrim) { scrim.remove(); scrim = null; } };
      document.body.appendChild(menuBtn); }
    menuBtn.setAttribute("aria-label", t("Apps", "יישומים"));
  }
  function shut() { document.documentElement.classList.remove("gs-open"); if (scrim) { scrim.remove(); scrim = null; } }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });
  function clearRail() { if (rail) { rail.remove(); rail = null; } if (menuBtn) { menuBtn.remove(); menuBtn = null; } document.documentElement.classList.remove("gs-on", "gs-open"); }

  /* ---------- settings ---------- */
  function themeMode() { var v = get(THEME_KEY); return v === "dark" || v === "light" ? v : "auto"; }
  function seg(attr, cur, opts) { return '<span class="gs-seg" role="group">' + opts.map(function (o) { return '<button type="button" ' + attr + '="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + esc(o[1]) + "</button>"; }).join("") + "</span>"; }
  function sw(k, on, label) { return '<button type="button" class="gs-sw" role="switch" data-sw="' + k + '" aria-checked="' + (!!+on) + '" aria-label="' + esc(label) + '"></button>'; }
  function row(title, desc, ctl) { return '<div class="gs-row"><div class="gs-t"><b style="font-weight:600">' + esc(title) + "</b>" + (desc ? "<small>" + esc(desc) + "</small>" : "") + "</div>" + ctl + "</div>"; }
  function drawSettings() {
    var p = prefs(), m = themeMode();
    dlg.setAttribute("dir", G.lang() === "he" ? "rtl" : "ltr");
    dlg.innerHTML = "<h2>" + esc(t("Settings", "הגדרות")) + "</h2>"
      + "<h3>" + esc(t("Appearance", "מראה")) + "</h3>"
      + row(t("Language", "שפה"), t("Hebrew switches the portal to right-to-left.", "עברית מעבירה את הפורטל לכתיבה מימין לשמאל."), seg("data-lang", G.lang(), [["en", "English"], ["he", "עברית"]]))
      + row(t("Theme", "ערכת נושא"), t("Auto follows your device.", "אוטומטי עוקב אחרי המכשיר."), seg("data-theme-m", m, [["auto", t("Auto", "אוטומטי")], ["light", t("Light", "בהיר")], ["dark", t("Dark", "כהה")]]))
      + row(t("Density", "צפיפות"), t("Compact fits more on screen.", "קומפקטי מציג יותר על המסך."), seg("data-pref-density", p.density, [["comfortable", t("Comfortable", "רגיל")], ["compact", t("Compact", "קומפקטי")]]))
      + row(t("Text size", "גודל טקסט"), "", seg("data-pref-size", p.size, [["normal", t("Normal", "רגיל")], ["large", t("Large", "גדול")]]))
      + row(t("Reduce motion", "הפחתת תנועה"), t("Turns off animations.", "מכבה אנימציות."), sw("calm", p.calm, t("Reduce motion", "הפחתת תנועה")))
      + "<h3>" + esc(t("Employee Portal home", "דף הבית של הפורטל")) + "</h3>"
      + row(t("Show birthdays", "הצגת ימי הולדת"), "", sw("birthdays", p.birthdays, t("Show birthdays", "הצגת ימי הולדת")))
      + '<div class="gs-foot"><button type="button" class="gs-btn" data-reset>' + esc(t("Reset to defaults", "איפוס לברירות מחדל")) + '</button><button type="button" class="gs-btn pri" data-close>' + esc(t("Done", "סיום")) + "</button></div>";
    dlg.querySelectorAll("[data-lang]").forEach(function (b) { b.onclick = function () { G.setLang(b.dataset.lang); }; });
    dlg.querySelectorAll("[data-theme-m]").forEach(function (b) { b.onclick = function () { var v = b.dataset.themeM; if (v === "auto") put(THEME_KEY, null); else put(THEME_KEY, v); document.documentElement.setAttribute("data-theme", G.theme()); drawSettings(); }; });
    dlg.querySelectorAll("[data-pref-density]").forEach(function (b) { b.onclick = function () { setPref("density", b.dataset.prefDensity); drawSettings(); }; });
    dlg.querySelectorAll("[data-pref-size]").forEach(function (b) { b.onclick = function () { setPref("size", b.dataset.prefSize); drawSettings(); }; });
    dlg.querySelectorAll("[data-sw]").forEach(function (b) { b.onclick = function () { var k = b.dataset.sw; setPref(k, +prefs()[k] ? 0 : 1); drawSettings(); }; });
    dlg.querySelector("[data-reset]").onclick = function () { put(PREF_KEY, null); put(THEME_KEY, null); document.documentElement.setAttribute("data-theme", G.theme()); applyPrefs(); drawSettings(); };
    dlg.querySelector("[data-close]").onclick = function () { dlg.close(); };
  }
  function openSettings() {
    if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "gs-dlg"; dlg.setAttribute("aria-label", "Settings"); dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); document.body.appendChild(dlg); }
    drawSettings(); if (!dlg.open) dlg.showModal();
  }
  G.openSettings = openSettings;
  G.mark = MARK;
  G.appIcon = function (key) { var a = APPS.filter(function (x) { return x.key === key; })[0]; return a ? svg(ic[a.id]) : ""; };

  /* ---------- go ---------- */
  function start() { build(); setInterval(build, 700); window.addEventListener("hashchange", function () { lastKey = ""; build(); }); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
