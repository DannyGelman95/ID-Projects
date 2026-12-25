/* =====================================================================
   I&D Projects Employee Portal — sign-in with the company Microsoft account.

   Used by every page when PORTAL_MS is true (config.js). The portal then
   talks to its own server (config.js → server.url, the code is in /server)
   instead of GitHub: each request carries the person's Microsoft token, and
   the server answers with the data that person may see. No GitHub token is
   needed on the device.
   ===================================================================== */
"use strict";
var IDPMs = (function () {
  var C = (typeof PORTAL_CONFIG !== "undefined" && PORTAL_CONFIG) || {}, E = C.entra || {}, on = typeof PORTAL_MS !== "undefined" && PORTAL_MS;
  var FLAG = "idp-portal-ms", GO = "idp-portal-ms-go", SCOPES = ["api://" + E.clientId + "/portal.access"];
  var src = (document.currentScript && document.currentScript.src) || location.href;
  var HOME = new URL("../", src).href;                         // the portal home: the one address registered with Microsoft
  var pca = null, account = null, starting = null;

  function library() {
    if (window.msal && window.msal.PublicClientApplication) return Promise.resolve(window.msal);
    return new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = HOME + "vendor/msal-browser.min.js";
      s.onload = function () { ok(window.msal); }; s.onerror = function () { no(new Error("The Microsoft sign-in component didn't load. Reload the page.")); };
      document.head.appendChild(s);
    });
  }
  /* → the signed-in Microsoft account, or null */
  function init() {
    if (starting) return starting;
    starting = library().then(function (m) {
      pca = new m.PublicClientApplication({
        auth: { clientId: E.clientId, authority: "https://login.microsoftonline.com/" + E.tenantId, redirectUri: HOME, postLogoutRedirectUri: HOME },
        cache: { cacheLocation: "localStorage" }
      });
      return pca.initialize ? pca.initialize() : null;
    }).then(function () { return pca.handleRedirectPromise(); }).then(function (res) {
      account = (res && res.account) || (pca.getActiveAccount && pca.getActiveAccount()) || pca.getAllAccounts()[0] || null;
      if (account && pca.setActiveAccount) pca.setActiveAccount(account);
      return account;
    });
    starting.catch(function () { starting = null; });
    return starting;
  }
  function leave() { return new Promise(function () {}); }     // the page is on its way to Microsoft
  function token(force) {
    return init().then(function () {
      if (!account) { location.href = HOME; return leave(); }
      return pca.acquireTokenSilent({ scopes: SCOPES, account: account, forceRefresh: !!force }).then(function (r) { return r.accessToken; }, function (e) {
        var need = (window.msal.InteractionRequiredAuthError && e instanceof window.msal.InteractionRequiredAuthError) ||
          /interaction_required|login_required|consent_required|no_tokens_found|no_account|monitor_window_timeout|timed_out/i.test((e && (e.errorCode || e.name || e.message)) || "");
        if (!need || navigator.onLine === false) throw e;
        pca.acquireTokenRedirect({ scopes: SCOPES, account: account });
        return leave();
      });
    });
  }
  /* the same call the pages make to GitHub's API, answered by the portal's server (a File is sent as it is) */
  function request(method, path, body, accept, signal) {
    function go(force) {
      return token(force).then(function (tok) {
        return fetch(String(C.server.url).replace(/\/+$/, "") + path, { method: method, cache: "no-store", signal: signal, headers: { Authorization: "Bearer " + tok, Accept: accept || "application/json", "Content-Type": "application/json" }, body: body instanceof Blob ? body : body ? JSON.stringify(body) : undefined });
      });
    }
    return go(false).then(function (r) { return r.status === 401 ? go(true) : r; });
  }
  function login(email) {
    var req = { scopes: SCOPES, prompt: "select_account", domainHint: String(C.domain || "").replace(/^@/, "") };
    if (email) { req.loginHint = email; delete req.prompt; }
    return init().then(function () { return pca.loginRedirect(req); });
  }
  /* what this browser keeps of the shared data: cleared when the account or the way in changes */
  function clearCaches() {
    try {
      Object.keys(localStorage).forEach(function (k) { if (/^idp-(workdesk-(v1|cloud-|session)|taskana-cache|taskana-v1|hr-cache)/.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
  }
  /* choose the way in on this device, and start over with it */
  function use(ms) {
    try { localStorage.setItem(FLAG, ms ? "1" : "0"); if (ms) sessionStorage.setItem(GO, "1"); } catch (e) {}
    clearCaches(); location.href = HOME; if (location.href.split("#")[0] === HOME) location.reload();
  }
  /* true once, right after "Sign in with Microsoft" was pressed on the other sign-in screen */
  function wanted() { var w = false; try { w = sessionStorage.getItem(GO) === "1"; sessionStorage.removeItem(GO); } catch (e) {} return w; }
  /* open a file kept next to the data file */
  function openFile(path, name) {
    var g = C.github || {};
    return request("GET", "/repos/" + g.owner + "/" + g.repo + "/contents/" + path.split("/").map(encodeURIComponent).join("/"), null, "application/vnd.github.raw+json").then(function (r) {
      if (!r.ok) throw new Error("The file can't be opened.");
      return r.blob();
    }).then(function (b) {
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name || path.split("/").pop();
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
    });
  }
  return {
    on: on, available: typeof PORTAL_MS_READY !== "undefined" && PORTAL_MS_READY, scopes: SCOPES,
    init: init, token: token, request: request, login: login, use: use, wanted: wanted, openFile: openFile, clearCaches: clearCaches,
    account: function () { return account; }, client: function () { return pca; }
  };
})();
