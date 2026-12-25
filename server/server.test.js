/* node --test   — made-up people and data only */
import test from "node:test";
import assert from "node:assert/strict";
import worker from "./worker.js";
import { view, apply, person } from "./policy.js";

const TID = "11111111-1111-1111-1111-111111111111", CID = "22222222-2222-2222-2222-222222222222";
const env = { OWNER: "o", REPO: "r", BRANCH: "main", DATA_FILE: "data.json", TENANT_ID: TID, CLIENT_ID: CID, DOMAIN: "@co.test", ORIGINS: "https://portal.test", GITHUB_TOKEN: "gh-secret" };
const U = (id, role, more) => ({ id, email: id + "@co.test", fullName: id, role, isActive: true, pendingActivation: false, teamId: null, managerId: null, dob: "1990-05-06", address: "Street " + id, city: "City", passwordHash: "HASH", passwordSalt: "SALT", entraId: "oid-" + id, ...more });
const data = () => ({
  _about: "x",
  workdesk: { app: "idp-workdesk", version: 7, data: {
    users: [U("boss", "CEO"), U("boss2", "CEO"), U("ops", "OPS"), U("lead", "TL", { teamId: "t1" }), U("emp", "EMP", { teamId: "t1", managerId: "lead" }), U("other", "EMP"), U("hr", "EMP", { access: { hr: "Admin" } }), U("books", "FIN", { access: { expenses: true } })],
    teams: [{ id: "t1", leadUserId: "lead" }], clients: [{ id: "c1", name: "C" }], projects: [{ id: "p1", clientId: "c1", name: "P" }], workOrders: [], budgets: [{ id: "b1", projectId: "p1", amount: 9 }], assignments: [],
    entries: [{ id: "e1", assignee: "emp", type: "Work", date: "2027-01-03", status: "registered" }, { id: "e2", assignee: "other", type: "Work", date: "2027-01-03", status: "registered" }, { id: "e3", assignee: "emp", type: "Work", date: "2026-12-03", status: "locked" }],
    planned: [], expenses: [{ id: "x1", userId: "other", amount: 5, status: "Approved" }], attachments: [], library: [], approvals: [], audit: [{ id: "a1", actorId: "boss", action: "z", before: { id: "emp", mobile: "1", passwordHash: "HASH", passwordSalt: "SALT", password: "HASH" }, after: { id: "emp", mobile: "2", passwordHash: "HASH" } }],
    expenseTypes: [{ id: "et", name: "Meals", ceiling: 100 }], teamRequests: [], settings: { weeklyHours: 42 }, dashboards: { boss: { boards: [1] } } } },
  taskana: { app: "idp-taskana", version: 1, users: [{ id: "emp", role: "Member" }], clients: [], projects: [], workOrders: [], tasks: [{ id: "k1", projectId: "p1", reporterId: "boss", title: "T" }], comments: [{ id: "m1", taskId: "k1", authorId: "boss", body: "hi" }], activity: [], views: [{ id: "v1", ownerId: "boss" }], notifications: [{ id: "n1", userId: "boss" }], attachments: [{ id: "f1", taskId: "k1", addedBy: "boss", ghPath: "attachments/f1-a.pdf" }], library: [], snippets: [] },
  kb: { cats: [], articles: [] },
  hr: { app: "idp-hr", version: 1, news: [], comments: [], reactions: [], events: [], rsvps: [], surveys: [{ id: "s1", status: "open", anonymous: true }], responses: [{ id: "r1", surveyId: "s1", answers: { q: "secret" } }], taken: [{ id: "s1:boss", surveyId: "s1", userId: "boss" }], cycles: [], reviews: [{ id: "w1", employeeId: "emp", managerId: "lead", status: "manager", self: { a: 1 }, mgr: { draft: "not yet" } }, { id: "w2", employeeId: "other", managerId: "boss", status: "done" }], kudos: [] },
  expenses: { settings: {}, entries: [{ id: "z1", amount: 777 }] }
});
const who = (d, id) => d.workdesk.data.users.find((u) => u.id === id);
const clone = (o) => JSON.parse(JSON.stringify(o));
/* one person's change: what they are shown, changed by fn, applied */
const act = (d, id, fn) => { const s = clone(view(d, who(d, id))); fn(s); return apply(d, who(d, id), s); };
const wd = (d) => d.workdesk.data;

test("nobody is sent passwords, and nothing changes when nothing was changed", () => {
  const d = data();
  for (const u of wd(d).users) {
    const s = view(d, u);
    assert.ok(!/HASH|SALT/.test(JSON.stringify(s)));
    assert.deepEqual(apply(d, u, clone(s)), d);
  }
});
test("the company's expenses: founders and the bookkeeper only", () => {
  const d = data();
  for (const u of wd(d).users) assert.equal(!!view(d, u).expenses, ["boss", "boss2", "books"].includes(u.id), u.id);
  assert.deepEqual(act(d, "ops", (s) => { s.expenses = { entries: [] }; }).expenses, d.expenses);
  assert.equal(act(d, "books", (s) => { s.expenses.entries[0].amount = 1; }).expenses.entries[0].amount, 1);
});
test("an employee sees own time only, and no private details of others", () => {
  const s = view(data(), who(data(), "emp")).workdesk.data;
  assert.deepEqual(s.entries.map((e) => e.id), ["e1", "e3"]);
  assert.deepEqual([s.expenses, s.budgets, s.audit, s.dashboards], [[], [], [], {}]);
  const o = s.users.find((u) => u.id === "other");
  assert.equal(o.address, undefined); assert.equal(o.dob, "1904-05-06");
  assert.equal(s.users.find((u) => u.id === "emp").address, "Street emp");
});
test("an employee can't raise themselves or touch others", () => {
  const d = data();
  const n = act(d, "emp", (s) => {
    const l = s.workdesk.data;
    Object.assign(l.users.find((u) => u.id === "emp"), { role: "CEO", access: { expenses: true }, managerId: null, mobile: "050" });
    l.users.find((u) => u.id === "other").fullName = "X"; l.users = l.users.filter((u) => u.id !== "boss");
    l.entries.push({ id: "e9", assignee: "other", status: "registered", type: "Work" }, { id: "e2", assignee: "emp", type: "Work" });
    l.entries.find((e) => e.id === "e3").hours = 9; l.settings.weeklyHours = 1; l.dashboards.boss = {}; l.clients = [];
    l.audit.push({ id: "a9", actorId: "boss", action: "fake" });
  });
  const e = who(n, "emp");
  assert.deepEqual([e.role, e.access, e.managerId, e.mobile, e.passwordHash], ["EMP", undefined, "lead", "050", "HASH"]);
  assert.equal(who(n, "other").fullName, "other"); assert.ok(who(n, "boss"));
  assert.deepEqual(wd(n).entries, wd(d).entries); assert.deepEqual(wd(n).settings, wd(d).settings); assert.deepEqual(wd(n).dashboards, wd(d).dashboards); assert.equal(wd(n).clients.length, 1);
  assert.equal(wd(n).audit.find((a) => a.id === "a9").actorId, "emp");
});
test("own hours are saved; own leave waits for a manager, who can approve it", () => {
  let d = act(data(), "emp", (s) => {
    s.workdesk.data.entries.push({ id: "w", assignee: "emp", type: "Work", date: "2027-01-04", status: "registered" }, { id: "v", assignee: "emp", type: "Vacation", date: "2027-01-05", status: "registered", approvedBy: "lead" });
    s.workdesk.data.approvals.push({ id: "ar", requesterId: "emp", assignedTo: "lead", entityTable: "entries", entityId: "v", status: "approved" });
  });
  const st = (x, id) => wd(x).entries.find((e) => e.id === id).status;
  assert.deepEqual([st(d, "w"), st(d, "v"), wd(d).approvals[0].status], ["registered", "pending", "pending"]);
  const self = act(d, "emp", (s) => { s.workdesk.data.entries.find((e) => e.id === "v").status = "registered"; s.workdesk.data.approvals[0].status = "approved"; });
  assert.deepEqual([st(self, "v"), wd(self).approvals[0].status], ["pending", "pending"]);
  d = act(d, "lead", (s) => { s.workdesk.data.entries.find((e) => e.id === "v").status = "registered"; Object.assign(s.workdesk.data.approvals[0], { status: "approved", decidedBy: "lead" }); });
  assert.deepEqual([st(d, "v"), wd(d).approvals[0].status], ["registered", "approved"]);
});
test("operations manages people but can't make a founder or open the expenses", () => {
  const n = act(data(), "ops", (s) => {
    const l = s.workdesk.data;
    l.users.find((u) => u.id === "emp").role = "PM"; l.users.find((u) => u.id === "other").role = "CEO"; l.users.find((u) => u.id === "hr").access = { hr: "Admin", expenses: true };
    l.users.find((u) => u.id === "boss").isActive = false; l.users = l.users.filter((u) => u.id !== "boss2");
    l.users.push({ id: "new", email: "new@co.test", role: "EMP", password: "x" }, { id: "new2", email: "n2@co.test", role: "CEO" });
  });
  assert.deepEqual([who(n, "emp").role, who(n, "other").role, who(n, "hr").access.expenses, who(n, "boss").isActive, !!who(n, "boss2")], ["PM", "EMP", undefined, true, true]);
  assert.deepEqual([who(n, "new").password, who(n, "new2")], [undefined, undefined]);
});
test("founders can do it all, and can't lock the company out", () => {
  let n = act(data(), "boss", (s) => { const l = s.workdesk.data; l.users.find((u) => u.id === "other").role = "CEO"; l.settings.weeklyHours = 40; l.expenseTypes = []; });
  assert.deepEqual([who(n, "other").role, wd(n).settings.weeklyHours, wd(n).expenseTypes.length], ["CEO", 40, 0]);
  n = act(data(), "boss", (s) => { for (const u of s.workdesk.data.users) if (u.role === "CEO") u.role = "EMP"; });
  assert.equal(who(n, "boss").role, "CEO");
});
test("Taskana: own views and notifications, others' comments safe, roles come from WorkDesk", () => {
  const d = data(), s = view(d, who(d, "emp")).taskana;
  assert.deepEqual([s.views, s.notifications, s.tasks.length], [[], [], 1]);
  const n = act(d, "emp", (x) => {
    const t = x.taskana; t.users[0].role = "Admin"; t.tasks = []; t.comments[0].body = "changed"; t.comments.push({ id: "m2", taskId: "k1", authorId: "emp", body: "mine" }, { id: "m3", taskId: "k1", authorId: "boss", body: "forged" });
    t.notifications.push({ id: "n2", userId: "boss", byId: "emp" });
  }).taskana;
  assert.deepEqual([n.users[0].role, n.tasks.length, n.comments.map((c) => c.body), n.views.length, n.notifications.length], ["Member", 1, ["hi", "mine"], 1, 2]);
  const del = act(d, "lead", (x) => { x.taskana.tasks = []; x.taskana.comments = []; }).taskana;
  assert.deepEqual([del.tasks.length, del.comments.length], [0, 0]);
});
test("HR: anonymous answers stay anonymous and private, reviews reach the right people", () => {
  const d = data(), s = view(d, who(d, "emp")).hr;
  assert.deepEqual([s.responses, s.taken, s.reviews.map((r) => r.id), s.reviews[0].mgr], [[], [], ["w1"], undefined]);
  const n = act(d, "emp", (x) => {
    x.hr.responses.push({ id: "r2", surveyId: "s1", userId: "emp", answers: { q: 1 } }); x.hr.taken.push({ id: "s1:emp", surveyId: "s1", userId: "emp" });
    x.hr.reviews[0].status = "done"; x.hr.news.push({ id: "fake" });
  }).hr;
  assert.deepEqual([n.responses.length, n.responses.find((r) => r.id === "r2").userId, n.taken.length, n.news.length], [2, undefined, 2, 0]);
  assert.deepEqual(n.reviews, d.hr.reviews);
  assert.equal(view(d, who(d, "hr")).hr.responses.length, 1);
});
test("somebody new gets the smallest role; an inactive person sees only themselves", () => {
  const d = data(), p = person(d, { oid: "new", email: "New.One@co.test", name: "New One" });
  assert.deepEqual([p.user.role, p.user.isActive, p.user.email, wd(p.env).users.length], ["EMP", true, "new.one@co.test", 9]);
  assert.equal(person(d, { oid: "oid-emp", email: "renamed@co.test" }).user.id, "emp");
  assert.equal(person(d, { oid: "somebody", email: "boss@co.test" }).user, null);
  const off = data(); who(off, "emp").isActive = false;
  const s = view(off, who(off, "emp"));
  assert.deepEqual([Object.keys(s), s.workdesk.data.users.length, s.workdesk.data.entries], [["_about", "workdesk"], 1, []]);
  assert.equal(apply(off, who(off, "emp"), { workdesk: { data: { entries: [] } } }), off);
});

/* ---------- the server itself, with a pretend Microsoft and a pretend GitHub ---------- */
const pair = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", pair.publicKey)), kid: "k", use: "sig" };
const enc = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
async function tok(id, more, head) {
  const now = Date.now() / 1000 | 0, body = enc({ alg: "RS256", kid: "k", ...head }) + "." + enc({ tid: TID, iss: `https://sts.windows.net/${TID}/`, aud: "api://" + CID, appid: CID, scp: "portal.access", exp: now + 3600, nbf: now - 5, oid: "oid-" + id, upn: id + "@co.test", name: id, ...more });
  return body + "." + Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", pair.privateKey, new TextEncoder().encode(body))).toString("base64url");
}
let repo;
const reply = (o, s = 200) => new Response(typeof o === "string" ? o : JSON.stringify(o), { status: s });
globalThis.fetch = async (url, o = {}) => {
  if (String(url).includes("/discovery/")) return reply({ keys: [jwk] });
  assert.equal(o.headers.Authorization, "Bearer gh-secret");
  const p = String(url).replace("https://api.github.com/repos/o/r", "").split("?")[0];
  if (p === "/contents/data.json" && o.method === "GET") return reply({ sha: "s" + repo.n, encoding: "base64", content: Buffer.from(repo.text ?? JSON.stringify(repo.data)).toString("base64") });
  if (p === "/contents/data.json") { const b = JSON.parse(o.body); if (b.sha !== "s" + repo.n) return reply({}, 409); repo.n++; repo.last = b.message; repo.data = JSON.parse(Buffer.from(b.content, "base64")); return reply({ content: { sha: "s" + repo.n } }); }
  return reply("FILE");
};
const call = async (id, method, path, body, t) => worker.fetch(new Request("https://api.test/repos/o/r" + path, { method, body: body && JSON.stringify(body), headers: { Origin: "https://portal.test", Authorization: "Bearer " + (t ?? await tok(id)) } }), env);
const read = async (id) => { const r = await call(id, "GET", "/contents/data.json"), j = await r.json(); return { sha: j.sha, d: JSON.parse(Buffer.from(j.content, "base64")) }; };

test("only a genuine, current company token for this app opens anything", async () => {
  repo = { n: 1, data: data() };
  const bad = [await tok("boss", { tid: "x" }), await tok("boss", { aud: "other" }), await tok("boss", { exp: 1 }), await tok("boss", { iss: "https://evil" }), await tok("boss", { scp: "User.Read" }), await tok("boss", { appid: "other" }), await tok("boss", {}, { alg: "none" }), (await tok("boss")).slice(0, -6) + "AAAAAA", "x.y.z", ""];
  const [h, , s] = (await tok("emp")).split("."), [, c] = (await tok("boss")).split("."); bad.push([h, c, s].join("."));
  for (const t of bad) assert.equal((await call("boss", "GET", "/contents/data.json", null, t)).status, 401);
  assert.equal((await call("", "GET", "/contents/data.json", null, await tok("boss", { upn: "boss@gmail.com" }))).status, 403);
  const r = await call("boss", "GET", "/contents/data.json");
  assert.equal(r.status, 200); assert.equal(r.headers.get("Access-Control-Allow-Origin"), "https://portal.test");
});
test("read, change, save; a stale save is refused; no empty commits", async () => {
  repo = { n: 1, data: data() };
  const a = await read("emp"); assert.equal(a.d.expenses, undefined);
  const put = (x) => call("emp", "PUT", "/contents/data.json", { sha: x.sha, message: "WorkDesk: data saved", content: Buffer.from(JSON.stringify(x.d)).toString("base64") });
  assert.equal((await put(a)).status, 200); assert.equal(repo.n, 1);
  a.d.workdesk.data.entries[0].description = "עברית"; assert.equal((await put(a)).status, 200);
  assert.equal(repo.data.workdesk.data.entries[0].description, "עברית"); assert.equal(repo.data.expenses.entries[0].amount, 777); assert.match(repo.last, /emp@co.test/);
  assert.equal((await put(a)).status, 409);
});
test("a first sign-in is written down; a damaged file is never overwritten", async () => {
  repo = { n: 1, data: data() };
  const r = await read("newbie"); assert.equal(repo.n, 2); assert.equal(r.d.workdesk.data.users.find((u) => u.email === "newbie@co.test").role, "EMP");
  await read("newbie"); assert.equal(repo.n, 2);
  repo = { n: 1, text: "{ broken" }; assert.equal((await call("boss", "GET", "/contents/data.json")).status, 502); assert.equal((await call("x", "GET", "/contents/data.json")).status, 502); assert.equal(repo.n, 1);
});
test("receipts and attachments follow the same rules; other paths don't exist", async () => {
  repo = { n: 1, data: data() };
  const st = async (id, m, p, b) => (await call(id, m, p, b)).status;
  assert.deepEqual([await st("boss", "GET", "/contents/receipts/2027/a-1.pdf"), await st("emp", "GET", "/contents/receipts/2027/a-1.pdf"), await st("emp", "GET", "/contents/attachments/f1-a.pdf"), await st("emp", "DELETE", "/contents/attachments/f1-a.pdf", { sha: "1" }), await st("emp", "GET", "/contents/attachments/unknown.pdf")], [200, 404, 200, 404, 404]);
  for (const p of ["/contents/README.md", "/commits", "/contents/receipts/..%2F..%2Fdata.json", "/contents/attachments/..%2Fdata.json", "/git/blobs/s1", "/contents/"]) assert.equal(await st("boss", "GET", p), 404, p);
});
