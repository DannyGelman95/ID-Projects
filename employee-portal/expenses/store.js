"use strict";
/* =====================================================================
   הוצאות העסק — storage.
   The expenses are the "expenses" section of ID-Projects-Data.json
   (shared/datafile.js): { settings: {…}, entries: […] }. Every change re-reads
   the newest data, applies the one change and saves it. Receipts are files of
   their own in the same private repository: receipts/<year>/<id>.<jpg|pdf>.
   With storage "local" (config.js) both stay in this browser.
   ===================================================================== */
var EXStore = (function () {
  var C = (typeof PORTAL_CONFIG !== "undefined" && PORTAL_CONFIG) || {}, g = C.github || {};
  var remote = C.storage === "github" && g.owner && g.repo, KEY = "idp-expenses-v1", FKEY = "idp-expenses-file:";
  /* own: the expenses have a private repository and an access token of their own (config.js → expenses.repo) */
  var own = !!(remote && C.expenses && C.expenses.repo), TOKEN = own ? "idp-expenses-github-token" : IDPortal.GITHUB_TOKEN_KEY;
  var REPO = "/repos/" + encodeURIComponent(g.owner) + "/" + encodeURIComponent(own ? C.expenses.repo : g.repo), BRANCH = own ? "main" : C.dataBranch || "main";
  function fail(m, tok) { var e = new Error(m); e.token = !!tok; return e; }
  function gh(method, path, body, accept) {
    if (IDPMs.on) return IDPMs.request(method, path, body, accept).catch(function () { throw fail("אין חיבור לשרת הפורטל. הנתונים לא נשמרו."); });
    var tok = ""; try { tok = localStorage.getItem(TOKEN) || ""; } catch (e) {}
    if (!tok && own) return Promise.reject(fail("צריך להזין פעם אחת במכשיר הזה את אסימון הגישה להוצאות.", true));
    if (!tok) return Promise.reject(fail("המכשיר עדיין לא מחובר לנתונים. פתחו את WorkDesk מפורטל העובדים, הזינו שם את אסימון הגישה, וחזרו לכאן."));
    return fetch("https://api.github.com" + path, { method: method, cache: "no-store", headers: { Authorization: "Bearer " + tok, Accept: accept || "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { if (r.status === 401 && own) throw fail("אסימון הגישה להוצאות לא תקף.", true); if (r.status === 401) throw fail("אסימון הגישה של GitHub לא תקף. היכנסו ל־WorkDesk והזינו אסימון חדש."); return r; }, function () { throw fail("אין חיבור לאינטרנט. הנתונים לא נשמרו."); });
  }
  function httpError(r) { return r.json().then(function (j) { return fail((j && j.message) || "GitHub " + r.status); }, function () { return fail("GitHub " + r.status); }); }
  function by() { var u = IDPortal.sessionUser(); return u && u.fullName ? " by " + u.fullName : ""; }
  var df = remote ? IDData.make("expenses", { fetch: gh, repo: REPO, branch: BRANCH, file: own ? "expenses.json" : C.dataFile || "ID-Projects-Data.json", httpError: httpError, message: function () { return "Expenses: updated" + by(); } }) : null;
  /* a token without access to the repository gets 404, the same answer as "no file yet": ask about the repository itself */
  function ready() {
    if (!own) return Promise.resolve();
    return gh("GET", REPO).then(function (r) { if (r.status === 404 || r.status === 403) throw fail("לאסימון הזה אין גישה למאגר ההוצאות.", true); if (!r.ok) return httpError(r).then(function (e) { throw e; }); });
  }
  function setToken(v) { localStorage.setItem(TOKEN, v); return ready().catch(function (e) { if (e.token) localStorage.removeItem(TOKEN); throw e; }); }
  function shape(d) { d = d || {}; d.settings = d.settings || {}; d.entries = d.entries || []; return d; }
  function fresh() {
    if (!remote) { var t = null; try { t = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} return Promise.resolve({ data: shape(t), etag: null }); }
    return df.read().then(function (r) { return { data: shape(r && JSON.parse(r.text)), etag: r ? r.etag : null }; });
  }
  function mutate(fn) {
    var n = 0;
    function go() {
      return fresh().then(function (s) {
        fn(s.data); var text = JSON.stringify(s.data);
        if (!remote) { localStorage.setItem(KEY, text); return s.data; }
        return df.write(text, s.etag).then(function (w) { if (w && w.conflict) { if (++n > 4) throw fail("מישהו אחר שומר באותו רגע. נסו שוב."); return go(); } return s.data; });
      });
    }
    return go();
  }
  /* file: { name, type, b64 } → the path it was saved under */
  function putFile(path, b64) {
    if (!remote) { try { localStorage.setItem(FKEY + path, b64); } catch (e) { return Promise.reject(fail("הקובץ גדול מדי לשמירה בדפדפן הזה.")); } return Promise.resolve(path); }
    var n = 0;
    function go() {
      return gh("PUT", REPO + "/contents/" + path, { message: "Expenses: receipt added" + by(), content: b64, branch: BRANCH }).then(function (r) {
        if (r.ok) return path;
        if (r.status === 409 && ++n < 5) return go();   // another commit at the same moment
        return httpError(r).then(function (e) { throw e; });
      });
    }
    return go();
  }
  function getFile(path) {
    var type = /\.pdf$/.test(path) ? "application/pdf" : "image/jpeg";
    if (!remote) { var b = localStorage.getItem(FKEY + path); if (!b) return Promise.reject(fail("הקובץ לא נמצא בדפדפן הזה.")); var s = atob(b), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return Promise.resolve(new Blob([a], { type: type })); }
    return gh("GET", REPO + "/contents/" + path + "?ref=" + encodeURIComponent(BRANCH), null, "application/vnd.github.raw+json").then(function (r) {
      if (!r.ok) return httpError(r).then(function (e) { throw e; });
      return r.arrayBuffer().then(function (x) { return new Blob([x], { type: type }); });
    });
  }
  return { ready: ready, setToken: setToken, own: own, fresh: fresh, mutate: mutate, putFile: putFile, getFile: getFile, remote: remote };
})();
