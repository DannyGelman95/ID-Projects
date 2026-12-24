/* =====================================================================
   I&D Projects Employee Portal — ID-Projects-Data.json

   All the portal's shared data lives in ONE JSON file in the GitHub
   repository (on the branch named in config.js):

     { "workdesk": {…}, "taskana": {…}, "hr": {…}, "kb": {…} }

   Each application owns one section. IDData.make(section, env) gives an
   application the same read / version / write it used for a file of its
   own, but a write only replaces ITS section: it re-reads the file, checks
   that the section is still the version the application was based on
   (otherwise it reports a conflict and the application merges, as before),
   swaps the section in and commits. If two people commit at the same
   moment the commit is retried on the newest file.

   env: { fetch: (method, path, body, accept) => Promise<Response>,
          repo: "/repos/owner/name", branch: "…", file: "ID-Projects-Data.json",
          httpError: (Response) => Promise<Error>, message: () => "commit text" }
   ===================================================================== */
"use strict";
var IDData = (function () {
  function b64ToUtf8(b) { var s = atob(String(b).replace(/\s/g, "")), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new TextDecoder().decode(a); }
  function utf8ToB64(t) { var a = new TextEncoder().encode(t), s = "", i; for (i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
  /* a short fingerprint of a section's text: the "version" an application is based on */
  function hash(t) { var h = 2166136261, i; for (i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16) + "-" + t.length; }

  var README = "I&D Projects shared data. Edited by the Employee Portal — each application owns one section. Do not edit by hand while people are using the portal.";

  function make(section, env) {
    var file = env.file || "ID-Projects-Data.json";
    function contents() { return env.repo + "/contents/" + file.split("/").map(encodeURIComponent).join("/"); }
    /* the whole file → { env: {…}, sha } or null when it does not exist yet */
    function load() {
      return env.fetch("GET", contents() + "?ref=" + encodeURIComponent(env.branch)).then(function (res) {
        if (res.status === 404) return null;
        if (!res.ok) return env.httpError(res).then(function (e) { throw e; });
        return res.json().then(function (m) {
          function parse(text) { var o; try { o = JSON.parse(text); } catch (e) { o = {}; } return { env: o && typeof o === "object" ? o : {}, sha: m.sha, size: m.size }; }
          if (m.encoding === "base64" && m.content) return parse(b64ToUtf8(m.content));
          /* over 1 MB the contents API leaves the content out: fetch the blob itself */
          return env.fetch("GET", env.repo + "/git/blobs/" + m.sha, null, "application/vnd.github.raw+json").then(function (r2) {
            if (!r2.ok) return env.httpError(r2).then(function (e) { throw e; });
            return r2.text().then(parse);
          });
        });
      });
    }
    function textOf(f) { return f && f.env[section] != null ? JSON.stringify(f.env[section]) : null; }
    return {
      read: function () {
        return load().then(function (f) { var t = textOf(f); return t == null ? null : { text: t, etag: hash(t), size: f.size }; });
      },
      version: function () { return load().then(function (f) { var t = textOf(f); return t == null ? null : hash(t); }); },
      write: function (text, etag) {
        var tries = 0;
        function attempt() {
          return load().then(function (f) {
            var cur = textOf(f);
            if ((cur == null ? null : hash(cur)) !== (etag || null)) return { conflict: true };   // someone saved this section since: merge first
            var o = f ? f.env : {}; if (!o._about) o = Object.assign({ _about: README }, o);
            o[section] = JSON.parse(text);
            var out = JSON.stringify(o, null, 1);
            var body = { message: (env.message ? env.message() : section + ": data saved"), content: utf8ToB64(out), branch: env.branch };
            if (f) body.sha = f.sha;
            return env.fetch("PUT", contents(), body).then(function (r) {
              if (r.ok) return { etag: hash(JSON.stringify(o[section])), size: out.length };
              if ((r.status === 409 || r.status === 422) && ++tries < 5) return attempt();   // another section was committed at the same moment: try on the newest file
              if (r.status === 409 || r.status === 422) return { conflict: true };
              return env.httpError(r).then(function (e) { throw e; });
            });
          });
        }
        return attempt();
      }
    };
  }
  return { make: make, hash: hash };
})();
