/* =====================================================================
   I&D Projects Employee Portal — the server (a Cloudflare Worker).

   People sign in with their company Microsoft account; the portal sends the
   token Microsoft gave it with every request. The server checks the token,
   finds the person in the data file and answers with the part of the data
   they may see (policy.js). The GitHub token that opens the private data
   repository stays here, as the secret GITHUB_TOKEN; browsers never see it.

   It answers the few GitHub addresses the portal already uses:
     GET  /repos/{owner}/{repo}, /repos/{owner}/{repo}/branches/{branch}
     GET, PUT          …/contents/{data file}
     GET, PUT, DELETE  …/contents/receipts/…  and  …/contents/attachments/…
   and /contracts/…, which has rules and storage of its own (contracts.js).
   ===================================================================== */
import { view, apply, person, mayFile, isLive } from "./policy.js";
import { contracts } from "./contracts.js";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
class Refuse extends Error { constructor(status, message) { super(message); this.status = status; } }

/* ---------- Microsoft's signature ---------- */
let keys = { at: 0, map: new Map() };                      // Microsoft's public keys: the same for everyone, kept between requests
const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const part = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));
async function signingKey(env, kid) {
  const age = Date.now() - keys.at;
  if ((!keys.map.has(kid) && age > 60e3) || age > 12 * 3600e3) {
    const r = await fetch(`https://login.microsoftonline.com/${env.TENANT_ID}/discovery/v2.0/keys`);
    if (!r.ok) throw new Refuse(503, "Microsoft sign-in can't be checked right now. Try again shortly.");
    const map = new Map();
    for (const k of (await r.json()).keys) if (k.kty === "RSA" && (!k.use || k.use === "sig"))
      map.set(k.kid, await crypto.subtle.importKey("jwk", { kty: "RSA", n: k.n, e: k.e }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
    keys = { at: Date.now(), map };
  }
  return keys.map.get(kid);
}
export async function claimsOf(request, env, now = Date.now()) {
  const no = () => new Refuse(401, "Sign in with your company Microsoft account.");
  const m = /^Bearer ([\w-]+)\.([\w-]+)\.([\w-]+)$/.exec(request.headers.get("Authorization") || "");
  if (!m) throw no();
  let head, c;
  try { head = part(m[1]); c = part(m[2]); } catch { throw no(); }
  if (head.alg !== "RS256" || !head.kid) throw no();
  const key = await signingKey(env, head.kid);
  if (!key || !(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(m[3]), new TextEncoder().encode(m[1] + "." + m[2])))) throw no();
  const t = now / 1000, id = env.CLIENT_ID, tid = env.TENANT_ID;
  const ok = c.tid === tid && [`https://login.microsoftonline.com/${tid}/v2.0`, `https://sts.windows.net/${tid}/`].includes(c.iss) &&
    [id, "api://" + id].includes(c.aud) && (c.azp || c.appid) === id && String(c.scp || "").split(" ").includes("portal.access") &&
    typeof c.exp === "number" && c.exp > t - 60 && (!c.nbf || c.nbf < t + 300) && c.oid;
  if (!ok) throw no();
  const email = String(c.preferred_username || c.upn || c.unique_name || "").toLowerCase();
  if (!email.endsWith(env.DOMAIN)) throw new Refuse(403, "Only company accounts ending in " + env.DOMAIN + " can use the portal.");
  return { oid: c.oid, email, name: String(c.name || "").slice(0, 120) };
}

/* ---------- the private repository ---------- */
function utf8(b64) { return new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0))); }
function toB64(text) { const a = new TextEncoder().encode(text); let s = ""; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); }
async function gh(env, method, path, body, accept) {
  const r = await fetch(`https://api.github.com/repos/${env.OWNER}/${env.REPO}${path}`, {
    method, body: body ? JSON.stringify(body) : undefined,
    headers: { Authorization: "Bearer " + env.GITHUB_TOKEN, Accept: accept || "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "employee-portal-server", "Content-Type": "application/json" }
  });
  if (r.status === 401 || r.status === 403) { console.error(JSON.stringify({ event: "github-refused", status: r.status })); throw new Refuse(502, "The portal's server can't open the data right now. Tell a founder: its GitHub access needs renewing."); }
  return r;
}
const where = (path) => "/contents/" + path.split("/").map(encodeURIComponent).join("/");
async function load(env) {
  const r = await gh(env, "GET", where(env.DATA_FILE) + "?ref=" + encodeURIComponent(env.BRANCH));
  if (!r.ok) throw new Refuse(502, "The portal's data file can't be opened (" + r.status + ").");
  const m = await r.json();
  let text = m.encoding === "base64" && m.content ? utf8(m.content) : null;
  if (text == null) {                                       // over 1 MB GitHub leaves the content out
    const b = await gh(env, "GET", "/git/blobs/" + m.sha, null, "application/vnd.github.raw+json");
    if (!b.ok) throw new Refuse(502, "The portal's data file can't be opened (" + b.status + ").");
    text = await b.text();
  }
  /* a file that can't be read is never treated as an empty one: the next save would erase it */
  let data; try { data = JSON.parse(text); } catch { throw new Refuse(502, "The portal's data file is damaged. Nothing was changed."); }
  if (!data || !data.workdesk || !data.workdesk.data || !Array.isArray(data.workdesk.data.users)) throw new Refuse(502, "The portal's data file is damaged. Nothing was changed.");
  return { data, sha: m.sha };
}
async function store(env, data, sha, message) {
  const r = await gh(env, "PUT", where(env.DATA_FILE), { message, content: toB64(JSON.stringify(data, null, 1)), branch: env.BRANCH, sha });
  if (r.status === 409 || r.status === 422) return null;    // somebody saved in between
  if (!r.ok) throw new Refuse(502, "The data could not be saved (" + r.status + ").");
  return (await r.json()).content.sha;
}
/* the data file and the person asking; a first sign-in is written down here */
async function open(env, claims) {
  for (let i = 0; i < 4; i++) {
    const f = await load(env), p = person(f.data, claims);
    if (!p.user) throw new Refuse(403, "This address is linked to another Microsoft account. Ask a founder.");
    if (p.env === f.data) return { ...f, user: p.user };
    const sha = await store(env, p.env, f.sha, "Portal: first Microsoft sign-in, " + p.user.email);
    if (sha) return { data: p.env, sha, user: p.user };
  }
  throw new Refuse(503, "The data file is busy. Try again in a moment.");
}

/* ---------- requests ---------- */
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });
async function bodyOf(request) {
  if (Number(request.headers.get("Content-Length") || 0) > 16 * 1024 * 1024) throw new Refuse(413, "The file is too large.");
  try { const b = await request.json(); if (b && typeof b === "object") return b; } catch {}
  throw new Refuse(400, "The request can't be read.");
}
const note = (m, u) => String(m || "Portal: data saved").replace(/\s+/g, " ").slice(0, 100) + " (" + u.email + ")";

async function answer(request, env) {
  const url = new URL(request.url), root = `/repos/${env.OWNER}/${env.REPO}`, method = request.method;
  const claims = await claimsOf(request, env);
  if (/^\/contracts(\/|$)/.test(url.pathname)) return contracts({ request, env, claims, path: url.pathname, load, json, Refuse });
  if (!url.pathname.startsWith(root)) throw new Refuse(404, "Not found");
  let path; try { path = decodeURIComponent(url.pathname.slice(root.length)); } catch { throw new Refuse(404, "Not found"); }
  if (method === "GET" && path === "") return json({ private: true, default_branch: env.BRANCH, permissions: { pull: true, push: true } });
  if (method === "GET" && path === "/branches/" + env.BRANCH) return json({ name: env.BRANCH });
  if (!path.startsWith("/contents/")) throw new Refuse(404, "Not found");
  const file = path.slice("/contents/".length), f = await open(env, claims), u = f.user;

  if (file === env.DATA_FILE) {
    if (method === "GET") {
      const text = JSON.stringify(view(f.data, u));
      return json({ sha: f.sha, size: text.length, encoding: "base64", content: toB64(text) });
    }
    if (method === "PUT") {
      if (!isLive(u)) throw new Refuse(403, "Your account isn't active.");
      const b = await bodyOf(request);
      if (b.sha !== f.sha) return json({ message: "The data changed since it was read." }, 409);
      let sent; try { sent = JSON.parse(utf8(String(b.content))); } catch { throw new Refuse(400, "The request can't be read."); }
      const next = apply(f.data, u, sent);
      if (same(next, f.data)) return json({ content: { sha: f.sha } });
      const sha = await store(env, next, f.sha, note(b.message, u));
      return sha ? json({ content: { sha } }) : json({ message: "The data changed since it was read." }, 409);
    }
    throw new Refuse(405, "Not allowed");
  }

  if (!["GET", "PUT", "DELETE"].includes(method) || !mayFile(f.data, u, method, file)) throw new Refuse(404, "Not found");
  if (method === "GET") {
    const r = await gh(env, "GET", where(file) + "?ref=" + encodeURIComponent(env.BRANCH), null, "application/vnd.github.raw+json");
    if (!r.ok) throw new Refuse(r.status === 404 ? 404 : 502, "The file can't be opened.");
    return new Response(r.body, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": "attachment" } });
  }
  const b = await bodyOf(request);
  const r = method === "PUT"
    ? await gh(env, "PUT", where(file), { message: note(b.message, u), content: String(b.content || ""), branch: env.BRANCH })
    : await gh(env, "DELETE", where(file), { message: note(b.message, u), sha: String(b.sha || ""), branch: env.BRANCH });
  if (!r.ok) return json({ message: "The file could not be saved." }, r.status === 409 || r.status === 422 ? r.status : 502);
  const j = await r.json();
  return json({ content: j.content ? { sha: j.content.sha, html_url: "" } : null });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin"), allowed = env.ORIGINS.split(",").includes(origin);
    let r;
    if (request.method === "OPTIONS") r = new Response(null, { status: allowed ? 204 : 403 });
    else try { r = await answer(request, env); } catch (e) {
      if (!(e instanceof Refuse)) console.error(JSON.stringify({ event: "error", message: String((e && e.stack) || e) }));
      r = e instanceof Refuse ? json({ message: e.message }, e.status) : json({ message: "Something went wrong on the portal's server." }, 500);
    }
    const h = new Headers(r.headers);
    h.set("Cache-Control", "no-store"); h.set("Vary", "Origin"); h.set("X-Content-Type-Options", "nosniff");
    if (allowed) {
      h.set("Access-Control-Allow-Origin", origin);
      h.set("Access-Control-Allow-Methods", "GET, PUT, DELETE");
      h.set("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept, X-GitHub-Api-Version");
      h.set("Access-Control-Max-Age", "86400");
    }
    return new Response(r.body, { status: r.status, headers: h });
  }
};
