/* node --test   — made-up people and data only. The database is a real SQLite with the real schema. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "./worker.js";

const TID = "11111111-1111-1111-1111-111111111111", CID = "22222222-2222-2222-2222-222222222222";
const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k", use: "sig" };
const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
async function tok(id) {
  const now = Date.now() / 1000 | 0, body = enc({ alg: "RS256", kid: "k" }) + "." + enc({ tid: TID, iss: `https://sts.windows.net/${TID}/`, aud: "api://" + CID, appid: CID, scp: "portal.access", exp: now + 3600, oid: "oid-" + id, upn: id + "@co.test", name: id });
  return body + "." + Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(body))).toString("base64url");
}
const U = (id, role, more) => ({ id, email: id + "@co.test", fullName: id, role, isActive: true, pendingActivation: false, entraId: "oid-" + id, ...more });
let users;
globalThis.fetch = async (url) => String(url).includes("/discovery/") ? new Response(JSON.stringify({ keys: [jwk] }))
  : new Response(JSON.stringify({ sha: "s", encoding: "base64", content: Buffer.from(JSON.stringify({ workdesk: { data: { users } } })).toString("base64") }));
function d1() {
  const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const run = (sql, a) => { const s = db.prepare(sql); if (/^\s*SELECT/i.test(sql)) return { results: s.all(...a).map((x) => ({ ...x })), meta: { changes: 0 } }; return { results: [], meta: { changes: Number(s.run(...a).changes) } }; };
  const st = (sql, a = []) => ({ bind: (...b) => st(sql, b), run: async () => run(sql, a), first: async () => run(sql, a).results[0] ?? null, now: () => run(sql, a) });
  return { prepare: st, batch: async (l) => l.map((s) => s.now()) };
}
let env, kv;
function fresh() {
  users = [U("boss", "CEO"), U("ops", "OPS"), U("fake", "CEO"), U("emp", "EMP", { access: { contracts: true, expenses: true } }), U("lawyer", "EMP")]; kv = new Map();
  env = { OWNER: "o", REPO: "r", BRANCH: "main", DATA_FILE: "data.json", TENANT_ID: TID, CLIENT_ID: CID, DOMAIN: "@co.test", ORIGINS: "https://portal.test", GITHUB_TOKEN: "x", FOUNDERS: "boss@co.test", CONTRACTS_DB: d1(),
    CONTRACTS_FILES: { put: async (k, b) => { kv.set(k, Buffer.from(await new Response(b).arrayBuffer())); }, get: async (k) => (kv.has(k) ? new Response(kv.get(k)).body : null), delete: async (k) => { kv.delete(k); } } };
}
const call = async (id, method, path, body, size) => {
  const raw = body instanceof Uint8Array, b = body === undefined ? undefined : raw ? body : JSON.stringify(body);
  const h = { Origin: "https://portal.test", Authorization: "Bearer " + await tok(id) }; if (b !== undefined) h["Content-Length"] = String(size ?? Buffer.byteLength(b));
  const r = await worker.fetch(new Request("https://api.test" + path, { method, body: b, headers: h }), env);
  return { status: r.status, body: r.headers.get("Content-Type").includes("json") ? await r.json() : Buffer.from(await r.arrayBuffer()).toString() };
};
const C1 = { rev: 0, userId: "emp", personName: "Emp", engagement: "employee", kind: "employment", title: "Employment agreement", startDate: "2027-01-01", junk: "x" };
const seed = async () => { fresh(); await call("boss", "PUT", "/contracts/contract-1", C1); return (await call("boss", "PUT", "/contracts/contract-1/files?name=" + encodeURIComponent("חוזה.pdf"), new TextEncoder().encode("PDF"))).body.id; };

test("only the server's own founders list counts: a role or access written in the data file opens nothing", async () => {
  const f = await seed();
  for (const id of ["ops", "fake", "emp", "lawyer", "stranger"]) {
    assert.deepEqual((await call(id, "GET", "/contracts/me")).body, { allowed: false, founder: false }, id);
    for (const [m, p, b] of [["GET", "/contracts"], ["GET", "/contracts/contract-1/files/" + f], ["PUT", "/contracts/contract-1", { ...C1, rev: 1 }], ["DELETE", "/contracts/contract-1"], ["PUT", "/contracts/access", { emails: [id + "@co.test"] }], ["DELETE", "/contracts/contract-1/files/" + f]])
      assert.equal((await call(id, m, p, b)).status, 404, id + " " + m + " " + p);
  }
  const l = (await call("boss", "GET", "/contracts")).body;
  assert.equal(l.contracts.length, 1); assert.equal(l.contracts[0].junk, undefined); assert.equal(l.contracts[0].files[0].name, "חוזה.pdf");
  assert.equal((await call("boss", "GET", "/contracts/contract-1/files/" + f)).body, "PDF");
  const anon = await worker.fetch(new Request("https://api.test/contracts"), env); assert.equal(anon.status, 401);
});
test("a reader the founders named reads and downloads, changes nothing, and stops when removed or deactivated", async () => {
  const f = await seed();
  assert.deepEqual((await call("boss", "PUT", "/contracts/access", { emails: ["Lawyer@co.test", "x@gmail.com", "boss@co.test"] })).body.readers, ["lawyer@co.test"]);
  assert.deepEqual((await call("lawyer", "GET", "/contracts/me")).body, { allowed: true, founder: false });
  const l = (await call("lawyer", "GET", "/contracts")).body; assert.equal(l.contracts.length, 1); assert.equal(l.readers, undefined);
  assert.equal((await call("lawyer", "GET", "/contracts/contract-1/files/" + f)).status, 200);
  for (const [m, p, b] of [["PUT", "/contracts/contract-1", { ...C1, rev: 1 }], ["DELETE", "/contracts/contract-1"], ["PUT", "/contracts/access", { emails: [] }], ["PUT", "/contracts/contract-1/files?name=a.pdf", new Uint8Array([1])], ["DELETE", "/contracts/contract-1/files/" + f]])
    assert.equal((await call("lawyer", m, p, b)).status, 403, m + " " + p);
  users.find((u) => u.id === "lawyer").isActive = false; assert.equal((await call("lawyer", "GET", "/contracts")).status, 404);
  const all = users; users = users.filter((u) => u.id !== "lawyer"); assert.equal((await call("lawyer", "GET", "/contracts")).status, 404); users = all;
  users.find((u) => u.id === "lawyer").isActive = true; assert.equal((await call("lawyer", "GET", "/contracts")).status, 200);
  await call("boss", "PUT", "/contracts/access", { emails: [] }); assert.equal((await call("lawyer", "GET", "/contracts")).status, 404);
});
test("changes: a stale save is refused, bad details too, and deleting takes the files along", async () => {
  const f = await seed();
  assert.equal((await call("boss", "PUT", "/contracts/contract-1", C1)).status, 409);
  assert.deepEqual((await call("boss", "PUT", "/contracts/contract-1", { ...C1, rev: 1, title: "T2" })).body, { id: "contract-1", rev: 2 });
  assert.equal((await call("boss", "PUT", "/contracts/contract-1", { ...C1, rev: 1 })).status, 409);
  assert.equal((await call("boss", "PUT", "/contracts/contract-2", { ...C1, kind: " " })).status, 400);
  assert.equal((await call("boss", "PUT", "/contracts/contract-2", { ...C1, endDate: "2026-01-01" })).status, 400);
  const up = (n, size, c = "contract-1") => call("boss", "PUT", `/contracts/${c}/files?name=${n}`, new Uint8Array([1]), size);
  assert.deepEqual([(await up("a.html")).status, (await up("a.svg")).status, (await up("a.pdf", 21 * 1024 * 1024)).status, (await up("a.pdf", undefined, "contract-9")).status, (await up("a.docx")).status], [400, 400, 413, 404, 200]);
  assert.equal(kv.size, 2);
  assert.equal((await call("boss", "DELETE", "/contracts/contract-1/files/" + f)).status, 200); assert.equal(kv.size, 1);
  assert.equal((await call("boss", "DELETE", "/contracts/contract-1")).status, 200); assert.equal(kv.size, 0);
  assert.equal((await call("boss", "GET", "/contracts")).body.contracts.length, 0);
});
