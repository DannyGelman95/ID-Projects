/* =====================================================================
   I&D Projects Employee Portal — who may see and change what.

   The data file is one JSON object with a section per application.
   view(env, user)            the copy of it this person may see
   apply(env, user, incoming) the file after this person's changes: what
                              they sent is compared with what they were
                              shown, and only the changes they are allowed
                              to make are carried into the real file.
   The rules follow the ones the applications already show on screen
   (PERM in index.html, can in taskana/js/core.js, isAdmin in hr/js/core.js,
   canEdit in kb/kb.js, access in shared/portal.js). Change them together.
   A change that is not allowed is left out; the browser gets the real data
   back at its next refresh.
   ===================================================================== */
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const list = (x) => (Array.isArray(x) ? x : []);
const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const byId = (l, id) => list(l).find((x) => x && x.id === id) || null;
const uniq = (l) => [...new Set(l)];
const without = (o, keys) => { const c = { ...o }; for (const k of keys) delete c[k]; return c; };

/* ---------- roles ---------- */
const ORDER = ["EMP", "SEN", "TL", "PM", "OPS", "FIN", "CEO", "EXT", "VIEW"];
const PERM = {
  reportOwnTime: "YYYYY-YY-", viewOthersTime: "--TPYYY-Y", editOthersTime: "--TPY-Y--", approveTime: "--TPY-Y--",
  planOwnWeek: "YYYYY-YY-", planOthersWeek: "--TPY-Y--", reportExpenses: "YYYYY-YY-", approveExpenses: "--TPY-Y--",
  viewBudgets: "---PYYY--", editBudgets: "---PY-Y--", createWorkOrders: "---PY-Y--", assignPeople: "--TPY-Y--",
  manageClientsProjects: "---PY-Y--", manageEmployeesRoles: "----Y-Y--", libraryRead: "YYYYYYY--", libraryWrite: "YYYYY-Y--",
  viewAuditLog: "----YYY--", manageTeams: "--YYY-Y--"
};
const scopeOf = (role, cap) => { const i = ORDER.indexOf(role); return i < 0 ? "-" : PERM[cap][i]; };
const can = (u, cap) => scopeOf(u.role, cap) !== "-";

const TASKANA_ROLES = ["Admin", "Manager", "Member", "External", "Viewer"];
const DEFAULT_TASKANA = { CEO: "Admin", OPS: "Admin", PM: "Manager", TL: "Manager", SEN: "Member", EMP: "Member", EXT: "External", FIN: "Viewer", VIEW: "Viewer" };
const DEFAULT_HR = { CEO: "Admin", OPS: "Admin", EXT: "none" };
export const isLive = (u) => !!u && u.isActive === true && !u.pendingActivation;
export function access(u) {
  if (!isLive(u)) return { workdesk: false, taskana: "none", kb: false, hr: "none", expenses: false };
  const a = obj(u.access);
  return {
    workdesk: a.workdesk == null ? true : !!a.workdesk,
    taskana: a.taskana == null ? DEFAULT_TASKANA[u.role] || "Viewer" : TASKANA_ROLES.includes(a.taskana) ? a.taskana : "none",
    kb: a.kb == null ? u.role !== "EXT" && u.role !== "VIEW" : !!a.kb,
    hr: a.hr == null ? DEFAULT_HR[u.role] || "Member" : ["Admin", "Member"].includes(a.hr) ? a.hr : "none",
    expenses: u.role === "CEO" || a.expenses === true
  };
}

/* the people whose records a capability reaches (Y everyone, T the team, P the people on their projects) */
function reach(d, u, cap) {
  const s = scopeOf(u.role, cap), users = list(d.users);
  if (s === "-") return new Set();
  if (s === "Y") return new Set(users.map((x) => x.id));
  const ids = [u.id];
  if (s === "T") {
    const led = list(d.teams).filter((t) => t.leadUserId === u.id).map((t) => t.id);
    for (const x of users) if ((x.teamId && x.teamId === u.teamId) || x.managerId === u.id || led.includes(x.teamId)) ids.push(x.id);
  } else {
    const p = ownedProjects(d, u);
    for (const e of list(d.entries)) if (p.has(e.projectId)) ids.push(e.assignee);
    for (const a of list(d.assignments)) if (p.has(a.projectId)) ids.push(a.userId);
  }
  return new Set(ids);
}
function ownedProjects(d, u) {
  return new Set([...list(d.projects).filter((p) => p.ownerUserId === u.id).map((p) => p.id), ...list(d.assignments).filter((a) => a.userId === u.id).map((a) => a.projectId)].filter(Boolean));
}

/* ---------- comparing what was sent with what was shown ---------- */
/* rule: { add(rec), edit(before, after, keys), del(before) } → the record to keep, or null / false to refuse */
function applyList(full, shown, sent, rule) {
  if (!Array.isArray(sent)) return full;
  const F = new Map(list(full).map((x) => [x && x.id, x])), S = new Map(list(shown).map((x) => [x && x.id, x]));
  const out = [...list(full)], got = new Set(), front = [];
  let known = false;
  for (const r of sent) {
    if (!r || typeof r !== "object" || typeof r.id !== "string" || got.has(r.id)) continue;
    got.add(r.id);
    const was = S.get(r.id);
    if (!was) {
      if (F.has(r.id)) continue;                                   // exists, but this person was not shown it
      const n = rule.add && rule.add(r);
      if (n) (known ? out : front).push(n);
      continue;
    }
    known = true;
    if (same(was, r)) continue;
    const keys = uniq([...Object.keys(was), ...Object.keys(r)]).filter((k) => k !== "id" && !same(was[k], r[k]));
    const before = F.get(r.id), after = { ...before };
    for (const k of keys) if (r[k] === undefined) delete after[k]; else after[k] = r[k];
    const n = rule.edit && rule.edit(before, after, keys);
    if (n) out[out.indexOf(before)] = n;
  }
  const gone = new Set();
  for (const [id, was] of S) if (id != null && !got.has(id) && F.has(id) && rule.del && rule.del(F.get(id), was)) gone.add(id);
  return [...front, ...out.filter((x) => !(x && gone.has(x.id)))];
}
const ALL = { add: (r) => r, edit: (b, a) => a, del: () => true };
const NONE = {};
/* put back the fields a person may not change */
const keep = (before, after, fields) => { const o = { ...after }; for (const k of fields) if (before[k] === undefined) delete o[k]; else o[k] = before[k]; return o; };

/* ---------- WorkDesk ---------- */
const SECRET = ["password", "passwordSalt", "passwordHash", "sessions"];
const OWN_PROFILE = ["fullName", "fullNameHe", "photoUrl", "mobile", "dob", "address", "city", "hideBirthday", "authProvider", "lastSignInAt"];
const GUARDED = ["entraId", ...SECRET];
const LEAVE = ["Sick", "Vacation"];

/* the log keeps a copy of a record before and after each change, and a person's record can hold a password */
const clean = (x) => (x && typeof x === "object" && !Array.isArray(x) ? without(x, SECRET) : x);
const logLine = (r) => (r && (r.before || r.after) ? { ...r, before: clean(r.before), after: clean(r.after) } : r);

function viewUsers(d, u) {
  const wide = can(u, "manageEmployeesRoles") || access(u).hr === "Admin";
  return list(d.users).map((x) => {
    const o = without(x, SECRET);
    if (wide || x.id === u.id) return o;
    delete o.address; delete o.city;
    if (x.hideBirthday) delete o.dob; else if (o.dob) o.dob = "1904" + String(o.dob).slice(4);   // the day, not the age
    return o;
  });
}
const linkedTo = (a) => (Array.isArray(a.entityIds) && a.entityIds.length ? a.entityIds : [a.entityId]);
function viewWorkdesk(sec, u) {
  const d = obj(sec.data), out = { ...d };
  if (!isLive(u)) {
    for (const k of Object.keys(out)) out[k] = Array.isArray(out[k]) ? [] : {};
    out.users = [without(u, SECRET)];
    return { ...sec, data: out };
  }
  const time = reach(d, u, "viewOthersTime"), approve = reach(d, u, "approveTime"), plan = reach(d, u, "planOthersWeek");
  const boss = can(u, "manageEmployeesRoles"), owned = ownedProjects(d, u), ext = u.role === "EXT", budgets = scopeOf(u.role, "viewBudgets");
  out.users = viewUsers(d, u);
  out.entries = list(d.entries).filter((e) => e.assignee === u.id || time.has(e.assignee) || approve.has(e.assignee));
  out.planned = list(d.planned).filter((e) => e.userId === u.id || time.has(e.userId) || plan.has(e.userId));
  out.expenses = list(d.expenses).filter((e) => e.userId === u.id || time.has(e.userId));
  out.approvals = list(d.approvals).filter((a) => boss || [a.requesterId, a.assignedTo, a.decidedBy].includes(u.id) || approve.has(a.requesterId));
  out.budgets = list(d.budgets).filter((b) => budgets === "Y" || (budgets === "P" && owned.has(b.projectId)));
  out.audit = can(u, "viewAuditLog") ? list(d.audit).map(logLine) : [];
  out.library = can(u, "libraryRead") ? list(d.library) : [];
  out.teamRequests = list(d.teamRequests).filter((r) => boss || [r.requesterId, r.approverId, r.userId].includes(u.id));
  out.dashboards = obj(d.dashboards)[u.id] ? { [u.id]: d.dashboards[u.id] } : {};
  if (ext) {
    const mine = list(d.assignments).filter((a) => a.userId === u.id);
    const wos = new Set(mine.map((a) => a.workOrderId)), ps = new Set(mine.map((a) => a.projectId));
    for (const w of list(d.workOrders)) if (wos.has(w.id)) ps.add(w.projectId);
    out.assignments = mine;
    out.workOrders = list(d.workOrders).filter((w) => wos.has(w.id) || ps.has(w.projectId));
    out.projects = list(d.projects).filter((p) => ps.has(p.id));
    const cs = new Set(out.projects.map((p) => p.clientId));
    out.clients = list(d.clients).filter((c) => cs.has(c.id));
  }
  return { ...sec, data: out };
}

function userRule(d, u) {
  const ceo = u.role === "CEO", boss = can(u, "manageEmployeesRoles");
  const books = (x) => obj(x.access).expenses === true;
  return {
    add: (r) => (boss && r.email && (ceo || (r.role !== "CEO" && !books(r))) ? without(r, GUARDED) : null),
    edit: (b, a) => {
      let o = keep(b, a, GUARDED);
      if (boss) {
        /* only a founder makes a founder, changes one, or opens the company's expenses to someone */
        if (!ceo && (b.role === "CEO" || a.role === "CEO")) return b.id === u.id ? o : null;
        if (!ceo && books(a) !== books(b)) o = { ...o, access: b.access };
        if (b.id === u.id) o = keep(b, o, ["role", "isActive", "pendingActivation", "email"]);
        return o;
      }
      if (b.id === u.id) return keep(b, o, Object.keys({ ...b, ...a }).filter((k) => k !== "id" && !OWN_PROFILE.includes(k)));
      if (can(u, "manageTeams") && b.role !== "CEO" && b.role !== "OPS")
        return keep(b, o, Object.keys({ ...b, ...a }).filter((k) => !["id", "teamId", "managerId"].includes(k)));
      return null;
    },
    del: (b) => boss && b.id !== u.id && (ceo || b.role !== "CEO")
  };
}
function applyWorkdesk(sec, shown, sent, u, now) {
  const d = obj(sec.data), S = obj(shown.data), N = obj(obj(sent).data), out = { ...d };
  if (!isLive(u)) return sec;
  const boss = can(u, "manageEmployeesRoles"), ceo = u.role === "CEO";
  const edit = reach(d, u, "editOthersTime"), approve = reach(d, u, "approveTime"), plan = reach(d, u, "planOthersWeek"), pay = reach(d, u, "approveExpenses");
  const decides = (id) => id !== u.id && approve.has(id);
  const typeOf = (x) => list(d.expenseTypes).find((t) => t.name === x.etype);

  /* own time: locked months stay locked, and leave is approved by somebody else */
  const ownEntry = (b, a) => {
    if (b && b.status === "locked" && !boss) return null;
    const o = { ...a };
    if (!ceo) {
      if (o.status === "locked" && !boss) o.status = b ? b.status : "registered";
      if (LEAVE.includes(o.type) && o.status === "registered" && !(b && b.status === "registered" && b.type === o.type && b.date === o.date)) o.status = "pending";
      if (o.approvedBy && !(b && b.approvedBy === o.approvedBy)) { o.approvedBy = b ? b.approvedBy : null; o.approvedAt = b ? b.approvedAt : null; }
    }
    return o;
  };
  const entries = {
    add: (r) => (r.assignee === u.id ? can(u, "reportOwnTime") && ownEntry(null, r) : edit.has(r.assignee) && r),
    edit: (b, a) => {
      if (a.assignee !== b.assignee && !(edit.has(a.assignee) || a.assignee === u.id)) return null;
      if (b.assignee === u.id) return can(u, "reportOwnTime") && ownEntry(b, a);
      if (!edit.has(b.assignee) && !decides(b.assignee)) return null;
      return !boss && (b.status === "locked" || a.status === "locked") ? null : a;
    },
    del: (b) => (b.status !== "locked" || boss) && (b.assignee === u.id ? can(u, "reportOwnTime") : edit.has(b.assignee))
  };
  const planned = {
    add: (r) => (r.userId === u.id ? can(u, "planOwnWeek") : plan.has(r.userId)) && r,
    edit: (b, a) => [a, b].every((x) => (x.userId === u.id ? can(u, "planOwnWeek") : plan.has(x.userId))) && a,
    del: (b) => (b.userId === u.id ? can(u, "planOwnWeek") : plan.has(b.userId))
  };
  const ownClaim = (b, a) => {
    const t = typeOf(a), o = { ...a };
    const over = (t && t.ceiling != null && a.vkind === "money" && Number(a.amount) > Number(t.ceiling)) || (t && t.requiresEvidence && !list(a.attachments).length);
    const agreed = b && b.status === "Approved" && same(b.amount, a.amount) && b.etype === a.etype && b.currency === a.currency;
    if (over && !agreed && !ceo) o.status = "Submitted";
    return o;
  };
  const claims = {
    add: (r) => (r.userId === u.id ? can(u, "reportExpenses") && ownClaim(null, r) : pay.has(r.userId) && r),
    edit: (b, a) => (a.userId !== b.userId ? null : b.userId === u.id ? can(u, "reportExpenses") && ownClaim(b, a) : pay.has(b.userId) && a),
    del: (b) => (b.userId === u.id ? can(u, "reportExpenses") : pay.has(b.userId))
  };
  const approvals = {
    add: (r) => {
      if (r.requesterId !== u.id && !edit.has(r.requesterId) && !boss) return null;
      return boss ? r : { ...r, status: "pending", decidedBy: null, decidedAt: null };
    },
    edit: (b, a) => {
      if (a.requesterId !== b.requesterId) return null;
      const mayDecide = b.requesterId !== u.id && (boss || (b.assignedTo === u.id && (can(u, "approveTime") || b.entityTable === "teamRequests")) || decides(b.requesterId));
      if (mayDecide || ceo) return a;
      if (b.requesterId !== u.id) return null;
      return keep(b, a, ["decidedBy", "decidedAt", "decisionNote", "assignedTo", "type", "entityTable", "payloadBefore", ...(a.status === "cancelled" ? [] : ["status"])]);
    },
    del: (b) => boss || (b.status === "pending" && (b.requesterId === u.id || edit.has(b.requesterId)))
  };
  const when = (ok) => (ok ? ALL : NONE);
  const projects = can(u, "manageClientsProjects") ? ALL : can(u, "approveTime") ? { add: (r) => r } : NONE;   // approving a new project's hours creates it
  const rules = {
    users: userRule(d, u), teams: when(can(u, "manageTeams")), clients: projects, projects,
    workOrders: can(u, "createWorkOrders") ? ALL : can(u, "approveTime") ? { add: (r) => r } : NONE,
    budgets: when(can(u, "editBudgets")), assignments: when(can(u, "assignPeople")),
    entries, planned, expenses: claims, approvals,
    library: when(can(u, "libraryWrite")), attachments: { add: (r) => r, edit: () => null, del: () => boss },
    expenseTypes: when(boss),
    teamRequests: {
      add: (r) => can(u, "manageTeams") && r.requesterId === u.id && (boss ? r : { ...r, status: "pending", decidedAt: null }),
      edit: (b, a) => (boss || b.approverId === u.id) && a, del: (b) => boss || b.requesterId === u.id
    },
    audit: { add: (r) => ({ ...logLine(r), actorId: u.id, at: now }) }                                                  // only ever added to
  };
  for (const k of Object.keys(rules)) {
    if (N[k] === undefined) continue;
    /* expense types and other short lists may hold records without ids: a manager replaces them whole */
    if (rules[k] === ALL && list(N[k]).some((x) => !x || typeof x.id !== "string")) { if (!same(S[k], N[k])) out[k] = N[k]; continue; }
    out[k] = applyList(d[k], S[k], N[k], rules[k]);
  }
  if (list(out.audit).length > AUDIT_MAX) out.audit = out.audit.slice(0, AUDIT_MAX);
  if (boss && N.settings && !same(S.settings, N.settings)) out.settings = N.settings;
  const board = obj(N.dashboards)[u.id];
  if (board && !same(board, obj(d.dashboards)[u.id])) out.dashboards = { ...obj(d.dashboards), [u.id]: board };
  /* the company is never left without a founder who can get in */
  if (!list(out.users).some((x) => x.role === "CEO" && isLive(x))) out.users = d.users;
  return { ...sec, data: out };
}
export const AUDIT_MAX = 4000;   // the same as in index.html

/* ---------- Taskana ---------- */
function outsideTasks(t, id) {
  const said = new Set(list(t.comments).filter((c) => c.authorId === id || list(c.mentions).includes(id)).map((c) => c.taskId));
  return new Set(list(t.tasks).filter((x) => x.assigneeId === id || x.reporterId === id || said.has(x.id)).map((x) => x.id));
}
function viewTaskana(t, u) {
  const role = access(u).taskana, out = { ...t };
  if (role === "none") return null;
  out.views = list(t.views).filter((v) => v.ownerId === u.id);
  out.notifications = list(t.notifications).filter((n) => n.userId === u.id);
  if (role === "External") {
    const ok = outsideTasks(t, u.id);
    out.tasks = list(t.tasks).filter((x) => ok.has(x.id));
    for (const k of ["comments", "activity", "attachments"]) out[k] = list(t[k]).filter((x) => ok.has(x.taskId));
    const ps = new Set(out.tasks.map((x) => x.projectId));
    out.projects = list(t.projects).filter((p) => ps.has(p.id));
    const cs = new Set(out.projects.map((p) => p.clientId));
    out.clients = list(t.clients).filter((c) => cs.has(c.id));
    out.workOrders = list(t.workOrders).filter((w) => ps.has(w.projectId));
    out.library = []; out.snippets = [];
  }
  return out;
}
function applyTaskana(t, shown, sent, u, wd) {
  const role = access(u).taskana, out = { ...t }, S = obj(shown), N = obj(sent);
  if (role === "none") return t;
  const admin = role === "Admin", mgr = admin || role === "Manager", writes = role !== "Viewer", ext = role === "External";
  const seen = new Set([...list(S.tasks), ...(writes ? list(N.tasks) : [])].map((x) => x && x.id));
  const onTask = (r) => seen.has(r.taskId);
  /* people come from WorkDesk: whoever saves, the role and the state are the ones WorkDesk gives */
  const person = (r) => {
    const w = byId(wd.users, r.id); if (!w) return admin ? r : null;
    const a = access(w).taskana;
    return { ...r, email: w.email, role: a === "none" ? "Viewer" : a, workdeskRole: w.role, isActive: isLive(w) && a !== "none" };
  };
  const synced = (coll) => (mgr ? ALL : { add: (r) => !ext && byId(wd[coll], r.id) && r, edit: (b, a) => !ext && a });
  const rules = {
    users: { add: person, edit: (b, a) => person(a), del: (b) => admin && !byId(wd.users, b.id) },
    clients: synced("clients"), workOrders: synced("workOrders"),
    projects: ext ? { edit: (b, a, keys) => (keys.every((k) => k === "nextNum") ? a : null) } : synced("projects"),
    tasks: { add: (r) => writes && r, edit: (b, a) => writes && a, del: (b) => mgr || (writes && b.reporterId === u.id) },
    comments: {
      add: (r) => onTask(r) && r.authorId === u.id && r,
      edit: (b, a) => (b.authorId === u.id ? keep(b, a, ["authorId", "taskId"]) : writes && onTask(b) ? keep(b, a, ["authorId", "taskId", "body", "mentions", "kind", "createdAt"]) : null),
      del: (b) => admin || b.authorId === u.id || (mgr && !byId(N.tasks, b.taskId))
    },
    activity: { add: (r) => onTask(r) && { ...r, userId: u.id }, del: (b) => mgr && !byId(N.tasks, b.taskId) },
    views: { add: (r) => r.ownerId === u.id && r, edit: (b, a) => a.ownerId === u.id && a, del: () => true },
    notifications: { add: (r) => (r.userId === u.id || r.byId === u.id) && r, edit: (b, a) => a.userId === u.id && a, del: () => true },
    attachments: { add: (r) => writes && onTask(r) && { ...r, addedBy: u.id }, edit: (b, a) => (mgr || b.addedBy === u.id) && a, del: (b) => mgr || b.addedBy === u.id },
    library: ext || !writes ? NONE : ALL, snippets: ext || !writes ? NONE : ALL
  };
  for (const k of Object.keys(rules)) if (N[k] !== undefined) out[k] = applyList(t[k], S[k], N[k], rules[k]);
  /* a deleted task takes its notifications with it, for everyone */
  const left = new Set(list(out.tasks).map((x) => x.id)), was = new Set(list(t.tasks).map((x) => x.id));
  if (left.size < was.size || [...was].some((id) => !left.has(id)))
    for (const k of ["comments", "activity", "notifications", "attachments"]) out[k] = list(out[k]).filter((x) => !was.has(x.taskId) || left.has(x.taskId));
  for (const k of ["app", "version", "rosterVersion", "libraryImported"]) if (N[k] !== undefined && (t[k] === undefined || (mgr && k !== "app"))) out[k] = N[k];
  return out;
}

/* ---------- Human Resources ---------- */
function hrState(s, today) { return s.status === "open" && s.closes && s.closes < today ? "closed" : s.status; }
function viewHr(h, u, today) {
  const role = access(u).hr, out = { ...h };
  if (role === "none") return null;
  if (role === "Admin") return out;
  out.taken = list(h.taken).filter((t) => t.userId === u.id);
  const took = new Set(out.taken.filter((t) => !t.deleted).map((t) => t.surveyId));
  out.surveys = list(h.surveys).filter((s) => s.deleted || s.status !== "draft");
  const open = new Map(out.surveys.filter((s) => s.showResults && !s.deleted && (took.has(s.id) || hrState(s, today) === "closed")).map((s) => [s.id, s]));
  out.responses = list(h.responses).filter((r) => r.userId === u.id || open.has(r.surveyId)).map((r) => (r.userId && r.userId !== u.id ? without(r, ["userId", "at", "updatedAt"]) : r));
  out.news = list(h.news).filter((n) => n.deleted || !n.publishAt || n.publishAt <= today);
  out.reviews = list(h.reviews).filter((r) => r.employeeId === u.id || r.managerId === u.id).map((r) => {
    if (r.managerId === u.id) return r.status === "self" ? without(r, ["self"]) : r;                  // still being written by the employee
    return r.status === "shared" || r.status === "done" ? r : without(r, ["mgr"]);                    // still being written by the manager
  });
  return out;
}
function applyHr(h, shown, sent, u) {
  const role = access(u).hr, out = { ...h }, S = obj(shown), N = obj(sent), admin = role === "Admin";
  if (role === "none") return h;
  const mine = (f) => ({ add: (r) => r[f] === u.id && r, edit: (b, a) => (b[f] === u.id && a[f] === u.id ? a : admin && a.deleted ? a : null) });
  const staff = admin ? ALL : NONE;
  const rules = {
    news: staff, events: staff, surveys: staff, cycles: staff,
    comments: mine("userId"), reactions: mine("userId"), rsvps: mine("userId"), kudos: mine("from"),
    taken: { add: (r) => r.userId === u.id && r.id === r.surveyId + ":" + u.id && r },
    responses: {
      add: (r) => {
        const s = byId(h.surveys, r.surveyId);
        if (!s || s.deleted || s.status !== "open" || byId(h.taken, s.id + ":" + u.id)) return null;
        return s.anonymous ? without(r, ["userId", "at"]) : { ...r, userId: u.id };
      },
      edit: (b, a) => admin && a.deleted && a
    },
    reviews: {
      add: (r) => admin && r,
      edit: (b, a) => {
        const emp = b.employeeId === u.id, man = b.managerId === u.id;
        if (admin) return emp && !man ? keep(b, a, ["mgr", "employeeId"]) : a;
        if (!emp && !man) return null;
        const step = b.status + ">" + a.status;
        const okStep = a.status === b.status || (emp && ["self>manager", "shared>done"].includes(step)) || (man && ["manager>shared"].includes(step));
        return keep(b, a, ["employeeId", "managerId", "cycleId", "deleted", ...(okStep ? [] : ["status"]),
          ...(emp && b.status === "self" ? [] : ["self", "selfAt"]), ...(man && b.status === "manager" ? [] : ["mgr", "sharedAt"]), ...(emp ? [] : ["ack"])]);
      },
      del: () => false
    }
  };
  for (const k of Object.keys(rules)) if (N[k] !== undefined) out[k] = applyList(h[k], S[k], N[k], { ...rules[k], del: null });   // HR marks as deleted, it never drops
  for (const k of ["app", "version", "seededAt"]) if (N[k] !== undefined && h[k] === undefined) out[k] = N[k];
  return out;
}

/* ---------- the whole file ---------- */
const mayWriteKb = (u) => u.role === "CEO" || u.role === "OPS" || access(u).hr === "Admin";
export function view(env, u, now = new Date().toISOString()) {
  const a = access(u), out = {}, today = now.slice(0, 10);
  if (env._about) out._about = env._about;
  if (env.workdesk) out.workdesk = viewWorkdesk(env.workdesk, u);
  if (env.taskana) { const t = viewTaskana(env.taskana, u); if (t) out.taskana = t; }
  if (env.kb && a.kb) out.kb = env.kb;
  if (env.hr) { const h = viewHr(env.hr, u, today); if (h) out.hr = h; }
  if (env.expenses && a.expenses) out.expenses = env.expenses;
  return out;
}
export function apply(env, u, sent, now = new Date().toISOString()) {
  const a = access(u), shown = view(env, u, now), out = { ...env };
  if (!isLive(u) || !sent || typeof sent !== "object") return env;
  if (sent.workdesk && env.workdesk) out.workdesk = applyWorkdesk(env.workdesk, obj(shown.workdesk), sent.workdesk, u, now);
  const wd = obj(obj(out.workdesk).data);
  if (sent.taskana && !same(sent.taskana, shown.taskana)) out.taskana = applyTaskana(obj(env.taskana), shown.taskana, sent.taskana, u, wd);
  if (sent.kb && a.kb && mayWriteKb(u) && !same(sent.kb, shown.kb)) out.kb = sent.kb;
  if (sent.hr && !same(sent.hr, shown.hr)) out.hr = applyHr(obj(env.hr), shown.hr, sent.hr, u);
  if (sent.expenses && a.expenses && !same(sent.expenses, shown.expenses)) out.expenses = sent.expenses;
  for (const k of ["taskana", "hr"]) if (out[k] && !env[k] && !Object.keys(out[k]).length) delete out[k];
  return out;
}

/* ---------- files next to the data file ---------- */
export function mayFile(env, u, method, path) {
  const a = access(u);
  if (/^receipts\/\d{4}\/[\w-]+\.(jpg|jpeg|png|pdf)$/i.test(path)) return a.expenses && method !== "DELETE";
  const f = /^attachments\/[^/]+$/.test(path) && !path.includes("..");
  if (!f || a.taskana === "none") return false;
  if (method === "PUT") return a.taskana !== "Viewer";
  const rec = list(obj(viewTaskana(obj(env.taskana), u)).attachments).find((x) => x.ghPath === path);
  if (!rec) return false;
  return method === "GET" || rec.addedBy === u.id || a.taskana === "Admin" || a.taskana === "Manager";
}

/* ---------- the person behind a Microsoft account ---------- */
/* Returns { user, env }: env is a new object when the file has to be saved (first sign-in, or somebody new). */
export function person(env, claims, now = new Date().toISOString(), newId = () => "u-" + crypto.randomUUID().slice(0, 13)) {
  const wd = obj(env.workdesk), d = obj(wd.data), users = list(d.users), email = claims.email.toLowerCase();
  const save = (nextUsers, user, action) => ({
    user, env: { ...env, workdesk: { ...wd, data: { ...d, users: nextUsers, audit: [{ id: "au-" + crypto.randomUUID().slice(0, 13), actorId: user.id, action, entityTable: "users", entityId: user.id, before: null, after: null, ip: "server", userAgent: "", at: now }, ...list(d.audit)] } } }
  });
  const known = users.find((x) => x.entraId && x.entraId === claims.oid);
  if (known) return { user: known, env };
  const match = users.find((x) => String(x.email || "").toLowerCase() === email);
  if (match) {
    if (match.entraId) return { user: null, env };                        // the address now belongs to another Microsoft account: a founder has to decide
    const u = { ...match, entraId: claims.oid, authProvider: "microsoft" };
    return save(users.map((x) => (x === match ? u : x)), u, "First Microsoft sign-in");
  }
  /* a company Microsoft account is enough to get in, with the smallest role: a founder raises it in Management → People */
  const u = {
    id: newId(), email, fullName: claims.name || email.split("@")[0], fullNameHe: "", role: "EMP", jobTitle: "", department: "", teamId: null, managerId: null,
    startDate: now.slice(0, 10), weeklyHours: 42, dailyHours: 9, employmentType: "full-time", photoUrl: "", isActive: true, pendingActivation: false, requestedRole: null,
    authProvider: "microsoft", mobile: "", sessions: [], entraId: claims.oid
  };
  return save([...users, u], u, "Account created by the first Microsoft sign-in");
}
