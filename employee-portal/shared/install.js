/* =====================================================================
   I&D Projects portal — "Install on your phone": a window with a QR code
   and three steps for iPhone or Android.
   The code opens the portal on the phone with ?install=1, which shows the
   same steps there. It is drawn in the browser (vendor/qrcode.js); nothing
   is sent anywhere. Needs shared/portal.js and shared/shell.js.
   ===================================================================== */
(function () {
  "use strict";
  if (typeof IDPortal === "undefined" || !IDPortal.mark) return;
  var G = IDPortal, script = document.currentScript, ROOT = script.src.replace(/shared\/install\.js.*$/, "");
  var t = G.t, dlg = null, os = "", prompt = null, qrWait = null;
  var PHONE = G.isMobileDevice(), ANDROID = /Android/i.test(navigator.userAgent);
  function standalone() { return navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches; }
  function link() { return ROOT + "?install=1"; }

  /* Chrome on Android can open its own install question from a button */
  window.addEventListener("beforeinstallprompt", function (e) { if (!PHONE) return; e.preventDefault(); prompt = e; if (dlg && dlg.open) draw(); });
  window.addEventListener("appinstalled", function () { prompt = null; if (dlg && dlg.open) dlg.close(); });

  var css = [
    "dialog.gi{width:min(720px,calc(100vw - 24px))}",
    "dialog.gi.phone{width:min(440px,calc(100vw - 24px))}",
    ".gi-h{display:flex;align-items:flex-start;gap:12px;padding:22px 24px 0}.gi-h>div{flex:1}",
    ".gs-dlg .gi-h h2{padding:0;outline:none;font-size:21px}.gi-h p{margin:4px 0 0;color:var(--muted,#5A6178);line-height:1.5}",
    ".gi-x{border:0;background:transparent;color:inherit;width:44px;height:44px;margin:-8px;border-radius:12px;display:grid;place-items:center;cursor:pointer;flex:none}.gi-x:hover{background:rgba(128,140,160,.16)}.gi-x svg{width:20px;height:20px}",
    ".gi-b{display:grid;grid-template-columns:248px minmax(0,1fr);gap:30px;padding:22px 24px 26px;align-items:start}",
    ".phone .gi-b{grid-template-columns:1fr;padding-top:18px}",
    ".gi-qr{background:#fff;border-radius:20px;padding:16px;border:1px solid rgba(128,140,160,.28);color:#0E1222;text-align:center;font-weight:600;font-size:14px}",
    ".gi-qr svg{display:block;width:100%;height:auto;margin-bottom:10px}.gi-qr .w{min-height:214px;display:grid;place-items:center;font-weight:500}",
    ".gi-tabs{display:flex;gap:4px;padding:4px;border-radius:13px;background:rgba(128,140,160,.16);margin-bottom:20px}",
    ".gi-tabs button{flex:1;border:0;background:transparent;color:inherit;font:inherit;font-weight:600;min-height:40px;border-radius:10px;cursor:pointer}",
    ".gi-tabs button[aria-pressed=true]{background:#2B4BF2;color:#fff}",
    ".gi ol{list-style:none;margin:0;padding:0;display:grid;gap:18px}",
    ".gi li{display:grid;grid-template-columns:32px 1fr;gap:12px;line-height:1.5}",
    ".gi .n{width:32px;height:32px;border-radius:50%;background:rgba(43,75,242,.13);color:#1C34B8;display:grid;place-items:center;font-weight:700}",
    ":root[data-theme=dark] .gi .n{background:rgba(143,162,255,.18);color:#B7C3FF}",
    ".gi li b{display:block;font-size:15.5px}.gi li small{display:block;font-size:13.5px;color:var(--muted,#5A6178)}",
    ".gi li b svg{width:18px;height:18px;vertical-align:-3px;margin-inline:3px}",
    ".gi .go{width:100%;min-height:48px;border:0;border-radius:12px;background:#2B4BF2;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer;margin-bottom:18px}",
    ".gi :focus-visible{outline:2px solid #2B4BF2;outline-offset:2px}",
    "@media(max-width:640px){.gi-b{grid-template-columns:1fr}.gi-qr{width:min(248px,100%);margin-inline:auto}}"
  ].join("\n");

  function svg(p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }
  var SHARE = svg('<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>'), DOTS = svg('<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3"/>');

  function steps() {
    return os === "android" ? [
      [t("Open the menu", "פותחים את התפריט") + DOTS, t("In Chrome, the three dots next to the address.", "ב-Chrome, שלוש הנקודות ליד הכתובת.")],
      [t("Choose Install", "בוחרים בהתקנה"), t("It may be called “Install app” or “Add to Home screen”.", "זה יכול להופיע כ״התקנת האפליקציה״ או ״הוספה למסך הבית״.")],
      [t("Confirm with Install", "מאשרים ב״התקנה״"), t("The I&D icon appears with your other apps.", "הסמל של I&D יופיע בין האפליקציות.")]
    ] : [
      [t("Tap Share", "לוחצים על שיתוף") + SHARE, t("In Safari. If you don't see it, tap the three dots next to the address first.", "ב-Safari. אם הכפתור לא מופיע, לוחצים קודם על שלוש הנקודות ליד הכתובת.")],
      [t("Choose Add to Home Screen", "בוחרים ״הוסף למסך הבית״"), t("Scroll down the list to find it.", "גוללים מטה ברשימה כדי למצוא.")],
      [t("Tap Add", "לוחצים ״הוסף״"), t("Keep “Open as Web App” on. The I&D icon appears on your Home Screen.", "משאירים את האפשרות לפתוח כאפליקציה דלוקה. הסמל של I&D יופיע במסך הבית.")]
    ];
  }

  /* error correction H leaves room for the I&D mark in the middle */
  function qrSvg(text) {
    var q = window.qrcode(0, "H"); q.addData(text); q.make();
    var n = q.getModuleCount(), d = "", r, c;
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + c + " " + r + "h1v1h-1z";
    var m = n * .2, o = (n - m) / 2, pad = .8;
    return '<svg viewBox="-2 -2 ' + (n + 4) + " " + (n + 4) + '" role="img" aria-label="' + t("QR code that opens the portal", "קוד QR שפותח את הפורטל") + '"><path fill="#0E1222" shape-rendering="crispEdges" d="' + d + '"/>'
      + '<rect x="' + (o - pad) + '" y="' + (o - pad) + '" width="' + (m + 2 * pad) + '" height="' + (m + 2 * pad) + '" rx="' + m * .32 + '" fill="#fff"/>'
      + G.mark.replace("<svg ", '<svg x="' + o + '" y="' + o + '" width="' + m + '" height="' + m + '" ') + "</svg>";
  }
  function loadQR() {
    if (window.qrcode) return Promise.resolve();
    if (!qrWait) qrWait = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = ROOT + "vendor/qrcode.js"; s.onload = ok; s.onerror = function () { qrWait = null; no(); }; document.head.appendChild(s); });
    return qrWait;
  }

  function draw() {
    dlg.dir = G.lang() === "he" ? "rtl" : "ltr";
    dlg.innerHTML = '<div class="gi-h"><div><h2 id="gi-title" tabindex="-1" autofocus>' + t("Install on your phone", "התקנה בטלפון") + "</h2><p>"
      + (PHONE ? t("Three short steps and the portal is an app on your phone.", "שלושה צעדים קצרים והפורטל הופך לאפליקציה בטלפון.") : t("Scan the code with the phone's camera, then follow the steps on the phone.", "סורקים את הקוד עם מצלמת הטלפון, וממשיכים בטלפון לפי הצעדים."))
      + '</p></div><button type="button" class="gi-x" aria-label="' + t("Close", "סגירה") + '">' + svg('<path d="M18 6 6 18M6 6l12 12"/>') + "</button></div>"
      + '<div class="gi-b">' + (PHONE ? "" : '<div class="gi-qr"><div class="w">' + t("Preparing the code…", "מכינים את הקוד…") + "</div></div>") + "<div>"
      + '<div class="gi-tabs" role="group" aria-label="' + t("Phone type", "סוג הטלפון") + '">' + [["iphone", "iPhone"], ["android", "Android"]].map(function (o) { return '<button type="button" data-os="' + o[0] + '" aria-pressed="' + (os === o[0]) + '">' + o[1] + "</button>"; }).join("") + "</div>"
      + (prompt && os === "android" ? '<button type="button" class="go">' + t("Install now", "התקנה עכשיו") + "</button>" : "")
      + "<ol>" + steps().map(function (s, i) { return '<li><span class="n" aria-hidden="true">' + (i + 1) + "</span><span><b>" + s[0] + "</b><small>" + s[1] + "</small></span></li>"; }).join("") + "</ol></div></div>";
    dlg.querySelector(".gi-x").onclick = function () { dlg.close(); };
    dlg.querySelectorAll("[data-os]").forEach(function (b) { b.onclick = function () { os = b.dataset.os; draw(); dlg.querySelector('[data-os="' + os + '"]').focus(); }; });
    var go = dlg.querySelector(".go"); if (go) go.onclick = function () { var p = prompt; prompt = null; p.prompt(); draw(); };
    var box = dlg.querySelector(".gi-qr");
    if (box) loadQR().then(function () { box.innerHTML = qrSvg(link()) + t("Scan to open the portal", "סריקה פותחת את הפורטל"); },
      function () { box.querySelector(".w").textContent = t("The code did not load. Open this address on the phone: ", "הקוד לא נטען. אפשר לפתוח בטלפון את הכתובת: ") + ROOT; });
  }
  G.openInstall = function () {
    if (!dlg) {
      var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      dlg = document.createElement("dialog"); dlg.className = "gs-dlg gi" + (PHONE ? " phone" : ""); dlg.setAttribute("aria-labelledby", "gi-title");
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); document.body.appendChild(dlg);
    }
    os = os || (ANDROID ? "android" : "iphone");
    draw(); if (!dlg.open) dlg.showModal();
  };

  /* arrived by scanning the code: show the steps, once, unless this already is the installed app */
  if (/[?&]install=1(&|$)/.test(location.search)) {
    var show = function () { try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} if (PHONE && !standalone()) G.openInstall(); };
    if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
  }
})();
