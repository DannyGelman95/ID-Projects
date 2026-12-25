/* =====================================================================
   I&D Projects Employee Portal — contracts and agreements.

   Kept apart from the rest of the portal's data on purpose: whoever holds
   a GitHub token for the data repository can read and change the data file,
   so neither the contracts nor the list of who may open them is there.
     CONTRACTS_DB     (D1)  the details, and the people the founders named
     CONTRACTS_FILES  (KV)  the files, under <contract id>/<file id>
     FOUNDERS         who is a founder: the server's own setting, never the
                      role written in the data file

   Founders see, add, change and delete, and name the readers.
   Readers see and download. For everybody else nothing here exists.

     GET         /contracts/me                 { allowed, founder }
     GET         /contracts                    the list
     PUT         /contracts/access             { emails } the readers
     PUT DELETE  /contracts/{id}               one contract
     PUT         /contracts/{id}/files?name=…  a file: the body is the file
     GET DELETE  /contracts/{id}/files/{file}
   ===================================================================== */
import { isLive, person } from "./policy.js";

export const MAX_FILE = 20 * 1024 * 1024, MAX_FILES = 20;
const ID = /^[\w-]{8,64}$/, DATE = /^\d{4}-\d{2}-\d{2}$/, FILE = /\.(pdf|docx?|jpe?g|png)$/i;
const TEXT = { userId: 64, personName: 120, engagement: 20, kind: 40, title: 200, notes: 4000 }, DATES = ["signedDate", "startDate", "endDate"];

const emails = (s) => String(s || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
/* only the known fields are kept */
export function clean(b) {
  const o = {};
  for (const k of Object.keys(TEXT)) o[k] = typeof b[k] === "string" ? b[k].trim().slice(0, TEXT[k]) : "";
  for (const k of DATES) o[k] = DATE.test(b[k]) ? b[k] : "";
  return o;
}

export async function contracts({ request, env, claims, path, load, json, Refuse }) {
  const db = env.CONTRACTS_DB, files = env.CONTRACTS_FILES, method = request.method, url = new URL(request.url);
  if (!db || !files) throw new Refuse(503, "Contracts aren't set up on the portal's server yet.");
  const missing = () => new Refuse(404, "Not found");
  const founders = emails(env.FOUNDERS), founder = founders.includes(claims.email);
  /* a reader is somebody a founder named, whose account in the portal is still active */
  const reader = async () => {
    if (!(await db.prepare("SELECT 1 FROM contract_readers WHERE email = ?").bind(claims.email).first())) return false;
    const { data } = await load(env), { user } = person(data, claims);
    return isLive(user) && data.workdesk.data.users.some((x) => x.id === user.id);
  };
  const allowed = founder || await reader();
  if (method === "GET" && path === "/contracts/me") return json({ allowed, founder });
  if (!allowed) throw missing();

  if (method === "GET" && path === "/contracts") {
    const q = [db.prepare("SELECT * FROM contracts ORDER BY created_at DESC"), db.prepare("SELECT * FROM contract_files ORDER BY added_at")];
    if (founder) q.push(db.prepare("SELECT email FROM contract_readers ORDER BY email"));
    const [c, f, r] = await db.batch(q), of = new Map();
    for (const x of f.results) of.set(x.contract_id, [...(of.get(x.contract_id) || []), { id: x.id, name: x.name, size: x.size, addedAt: x.added_at }]);
    return json({
      founder, ...(founder ? { founders, readers: r.results.map((x) => x.email) } : {}),
      contracts: c.results.map((x) => ({ ...JSON.parse(x.data), id: x.id, rev: x.rev, createdAt: x.created_at, updatedAt: x.updated_at, updatedBy: x.updated_by, files: of.get(x.id) || [] }))
    });
  }

  const m = /^\/contracts\/([^/]+)(?:\/(files)(?:\/([^/]+))?)?$/.exec(path);
  if (!m || (m[3] && !ID.test(m[3]))) throw missing();
  const [, id, inFiles, fileId] = m, now = new Date().toISOString();

  if (method === "GET" && fileId) {
    const f = await db.prepare("SELECT name FROM contract_files WHERE id = ? AND contract_id = ?").bind(fileId, id).first();
    const body = f && await files.get(id + "/" + fileId, "stream");
    if (!body) throw missing();
    return new Response(body, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": "attachment" } });
  }
  if (!founder) throw new Refuse(403, "Only the founders can change contracts.");

  const bodyJson = async () => {
    if (Number(request.headers.get("Content-Length") || 0) > 64 * 1024) throw new Refuse(413, "The request is too large.");
    try { const b = await request.json(); if (b && typeof b === "object") return b; } catch {}
    throw new Refuse(400, "The request can't be read.");
  };

  if (id === "access" && !inFiles && method === "PUT") {
    const sent = (await bodyJson()).emails;
    if (!Array.isArray(sent)) throw new Refuse(400, "The request can't be read.");
    const list = [...new Set(sent.map((e) => String(e).trim().toLowerCase()))].filter((e) => e.endsWith(env.DOMAIN) && !founders.includes(e)).slice(0, 200);
    await db.batch([db.prepare("DELETE FROM contract_readers"), ...list.map((e) => db.prepare("INSERT INTO contract_readers (email, added_at, added_by) VALUES (?, ?, ?)").bind(e, now, claims.email))]);
    return json({ readers: list.sort() });
  }
  if (!ID.test(id)) throw missing();

  if (!inFiles && method === "PUT") {
    const b = await bodyJson(), data = clean(b), rev = Number(b.rev) || 0;
    if (!data.personName || !data.kind) throw new Refuse(400, "A contract needs a person and a type.");
    if (data.startDate && data.endDate && data.endDate < data.startDate) throw new Refuse(400, "The end date is before the start date.");
    const r = rev
      ? await db.prepare("UPDATE contracts SET data = ?, rev = rev + 1, updated_at = ?, updated_by = ? WHERE id = ? AND rev = ?").bind(JSON.stringify(data), now, claims.email, id, rev).run()
      : await db.prepare("INSERT OR IGNORE INTO contracts (id, rev, data, created_at, created_by, updated_at, updated_by) VALUES (?, 1, ?, ?, ?, ?, ?)").bind(id, JSON.stringify(data), now, claims.email, now, claims.email).run();
    if (!r.meta.changes) throw new Refuse(409, "Someone else changed this contract. Close it and open it again.");
    return json({ id, rev: rev + 1 });
  }
  if (!inFiles && method === "DELETE") {
    const [f] = await db.batch([db.prepare("SELECT id FROM contract_files WHERE contract_id = ?").bind(id), db.prepare("DELETE FROM contract_files WHERE contract_id = ?").bind(id), db.prepare("DELETE FROM contracts WHERE id = ?").bind(id)]);
    await Promise.all(f.results.map((x) => files.delete(id + "/" + x.id)));
    return json({ ok: true });
  }
  if (inFiles && !fileId && method === "PUT") {
    const name = String(url.searchParams.get("name") || "").replace(/[\u0000-\u001f\\/]/g, " ").trim().slice(-160), size = Number(request.headers.get("Content-Length") || 0);
    if (!FILE.test(name)) throw new Refuse(400, "Attach a PDF, a Word document or an image.");
    if (size > MAX_FILE) throw new Refuse(413, "The file is larger than 20 MB.");
    if (!size || !request.body) throw new Refuse(400, "The file is empty.");
    const n = await db.prepare("SELECT (SELECT COUNT(*) FROM contracts WHERE id = ?1) AS c, (SELECT COUNT(*) FROM contract_files WHERE contract_id = ?1) AS f").bind(id).first();
    if (!n.c) throw missing();
    if (n.f >= MAX_FILES) throw new Refuse(400, "This contract already has 20 files.");
    const fid = crypto.randomUUID(), key = id + "/" + fid;
    await files.put(key, request.body);                      // streamed: the file never passes through the server's own processing
    const drop = () => files.delete(key);
    let r;
    try { r = await db.prepare("INSERT INTO contract_files (id, contract_id, name, size, added_at, added_by) SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE EXISTS (SELECT 1 FROM contracts WHERE id = ?2)").bind(fid, id, name, size, now, claims.email).run(); } catch (e) { await drop(); throw e; }
    if (!r.meta.changes) { await drop(); throw missing(); }  // deleted while the file was on its way
    return json({ id: fid, name, size });
  }
  if (fileId && method === "DELETE") {
    const r = await db.prepare("DELETE FROM contract_files WHERE id = ? AND contract_id = ?").bind(fileId, id).run();
    if (!r.meta.changes) throw missing();
    await files.delete(id + "/" + fileId);
    return json({ ok: true });
  }
  throw new Refuse(405, "Not allowed");
}
