/* =====================================================================
   I&D Projects WorkDesk — Management → Contracts & Agreements.

   The contracts of everybody in the company, employees and contractors.
   They are NOT in the portal's data file: they are kept by the portal's
   server (server/contracts.js), which gives them only to the founders and
   to the people the founders named, after checking their Microsoft sign-in.
   What this file hides or shows is a convenience; the server decides.
   Nothing here is written to the browser's storage.
   ===================================================================== */
"use strict";
WDI18N.add({
"Contracts & Agreements": "חוזים והסכמים",
"Only the founders and the people they choose can open this. The contracts are kept apart from the rest of the portal's data.": "רק המייסדים ומי שהם בחרו יכולים לפתוח את הלשונית הזו. החוזים נשמרים בנפרד משאר נתוני הפורטל.",
"You can read and download. Only the founders can add or change contracts.": "אפשר לצפות ולהוריד. רק המייסדים יכולים להוסיף או לשנות חוזים.",
"Contracts open only with a Microsoft sign-in": "החוזים נפתחים רק בכניסה עם Microsoft",
"The portal's server has to know for certain who is asking before it shows a contract, and the password sign-in can't prove that.": "לפני שמוצג חוזה, השרת של הפורטל חייב לדעת בוודאות מי מבקש אותו, וכניסה עם סיסמה לא יכולה להוכיח זאת.",
"Sign in with Microsoft": "כניסה עם Microsoft",
"Contracts can't be opened right now": "אי אפשר לפתוח את החוזים כרגע",
"Try again": "לנסות שוב",
"Loading contracts…": "החוזים נטענים…",
"Who can see this": "מי יכול לראות",
"New contract": "חוזה חדש",
"Edit contract": "עריכת חוזה",
"No contracts yet": "עדיין אין חוזים",
"Add the first one: choose the person, the type of agreement and the dates, and attach the signed file.": "הוסיפו את הראשון: בחרו את האדם, את סוג ההסכם ואת התאריכים, וצרפו את הקובץ החתום.",
"No contract on file": "אין חוזה שמור",
"Add a contract for {name}": "הוספת חוזה עבור {name}",
"Person": "אדם", "Works as": "מועסק/ת כ־", "Agreement": "הסכם", "Type of agreement": "סוג ההסכם", "Period": "תקופה", "Files": "קבצים",
"Employee": "עובד/ת", "Contractor": "קבלן", "Founder": "מייסד/ת",
"Employment agreement": "הסכם עבודה", "Contractor agreement": "הסכם קבלן", "Confidentiality (NDA)": "הסכם סודיות (NDA)", "Founders' agreement": "הסכם מייסדים", "Amendment": "תוספת להסכם", "Other agreement": "הסכם אחר",
"In force": "בתוקף", "Not signed": "לא נחתם", "Starts later": "טרם התחיל", "Ends soon": "מסתיים בקרוב", "Ended": "הסתיים",
"In force: {n}": "בתוקף: {n}", "Ending soon: {n}": "מסתיימים בקרוב: {n}", "Not signed: {n}": "לא נחתמו: {n}",
"Someone who isn't in the portal…": "מישהו שאינו בפורטל…",
"Full name": "שם מלא",
"Title": "כותרת", "e.g. Employment agreement 2027": "למשל: הסכם עבודה 2027",
"Signed on": "נחתם בתאריך", "Starts on": "תחילה", "Ends on": "סיום", "Leave the end date empty for an agreement with no end date.": "בהסכם ללא תאריך סיום משאירים את השדה ריק.",
"No end date": "ללא תאריך סיום", "Notes": "הערות",
"Add files": "הוספת קבצים", "PDF, Word or an image, up to 20 MB each.": "PDF, Word או תמונה, עד 20 מ״ב לקובץ.",
"will be added": "יתווסף", "Remove file {name}": "הסרת הקובץ {name}", "Open {name}": "פתיחת {name}",
"Choose a person.": "בחרו אדם.", "Write the person's name.": "כתבו את שם האדם.", "The end date is before the start date.": "תאריך הסיום מוקדם מתאריך התחילה.",
"Attach a PDF, a Word document or an image.": "צרפו PDF, מסמך Word או תמונה.", "The file is larger than 20 MB.": "הקובץ גדול מ־20 מ״ב.", "The file is empty.": "הקובץ ריק.", "This contract already has 20 files.": "לחוזה הזה כבר מצורפים 20 קבצים.",
"Someone else changed this contract. Close it and open it again.": "מישהו אחר שינה את החוזה. סגרו ופתחו אותו שוב.",
"Contracts aren't set up on the portal's server yet.": "החוזים עדיין לא הוגדרו בשרת של הפורטל.",
"Only the founders can change contracts.": "רק המייסדים יכולים לשנות חוזים.",
"The details were saved, but a file wasn't: {why}": "הפרטים נשמרו, אבל קובץ אחד לא: {why}",
"The server didn't answer. Check the connection and try again.": "השרת לא ענה. בדקו את החיבור ונסו שוב.",
"Contract saved.": "החוזה נשמר.", "Contract deleted.": "החוזה נמחק.", "Saving…": "שומר…",
"Delete contract": "מחיקת חוזה", "Delete this contract?": "למחוק את החוזה?",
"\u201c{title}\u201d of {name} and its files will be deleted for good. This can't be undone.": "״{title}״ של {name} והקבצים שלו יימחקו לתמיד. אי אפשר לבטל את זה.",
"The founders always can. Tick whoever else may read and download the contracts. They can't add, change or delete.": "המייסדים תמיד יכולים. סמנו מי עוד רשאי לצפות בחוזים ולהוריד אותם. הם לא יוכלו להוסיף, לשנות או למחוק.",
"There is nobody else in the portal yet.": "אין עדיין אף אחד נוסף בפורטל.", "Saved.": "נשמר."
});

var WDContracts = (function () {
  var allowed = null, checkedFor = null, subs = [];
  function call(method, path, body) {
    return IDPMs.request(method, "/contracts" + path, body).then(function (r) {
      if (r.ok) return r;
      return r.json().catch(function () { return {}; }).then(function (j) { var e = new Error(j.message || "The server didn't answer. Check the connection and try again."); e.status = r.status; throw e; });
    }, function () { throw new Error("The server didn't answer. Check the connection and try again."); });
  }
  function json(method, path, body) { return call(method, path, body).then(function (r) { return r.json(); }); }
  /* asks the server once per sign-in whether this person may open the contracts, and redraws WorkDesk with the answer */
  function useAccess(sessionId) {
    var s = useState(0), bump = s[1];
    useEffect(function () { var f = function () { bump(function (n) { return n + 1; }); }; subs.push(f); return function () { subs = subs.filter(function (x) { return x !== f; }); }; }, []);
    useEffect(function () {
      if (!sessionId || !IDPMs.on || checkedFor === sessionId) return;
      checkedFor = sessionId; allowed = null;
      json("GET", "/me").then(function (a) { allowed = !!a.allowed; subs.forEach(function (f) { f(); }); }, function () { checkedFor = null; });
    }, [sessionId]);
  }
  /* until the server has answered, the founders see the tab (it then explains what is missing) */
  function visible(u) { return allowed == null ? u.role === "CEO" : allowed; }
  return { call: call, json: json, useAccess: useAccess, visible: visible };
})();

var CT_KINDS = [
  { value: "employment", label: "Employment agreement" }, { value: "contractor", label: "Contractor agreement" }, { value: "nda", label: "Confidentiality (NDA)" },
  { value: "founders", label: "Founders' agreement" }, { value: "amendment", label: "Amendment" }, { value: "other", label: "Other agreement" }
];
var CT_ENGAGEMENTS = [{ value: "employee", label: "Employee" }, { value: "contractor", label: "Contractor" }, { value: "founder", label: "Founder" }];
var CT_SOON_DAYS = 60, CT_MAX = 20 * 1024 * 1024, CT_FILE = /\.(pdf|docx?|jpe?g|png)$/i;
function ctLabel(list, v) { for (var i = 0; i < list.length; i++) if (list[i].value === v) return list[i].label; return "—"; }
function ctEngagement(u) { return !u ? "" : u.role === "CEO" ? "founder" : u.role === "EXT" || u.employmentType === "contractor" ? "contractor" : "employee"; }
/* where a contract stands today: { k: chip colour, label, order } */
function ctState(c) {
  var t = todayStr();
  if (c.endDate && c.endDate < t) return { id: "ended", k: "mut", label: "Ended", order: 5 };
  if (!c.signedDate) return { id: "unsigned", k: "amber", label: "Not signed", order: 1 };
  if (c.startDate && c.startDate > t) return { id: "later", k: "mut", label: "Starts later", order: 4 };
  if (c.endDate && (s2d(c.endDate) - s2d(t)) / 864e5 <= CT_SOON_DAYS) return { id: "soon", k: "amber", label: "Ends soon", order: 2 };
  return { id: "on", k: "gr", label: "In force", order: 3 };
}
function ctPerson(db, c) { var u = c.userId && byId(db.users, c.userId); return u ? userName(db, u.id) : c.personName; }
function ctTitle(c) { return c.title || WDI18N.t(ctLabel(CT_KINDS, c.kind)); }
function ctSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }

/* PDFs and images open in a new tab, Word files are downloaded */
function ctOpenFile(contractId, f) {
  var ext = f.name.split(".").pop().toLowerCase(), type = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" }[ext];
  var tab = type ? window.open("", "_blank") : null;           // opened now, while the click still counts
  if (tab) tab.opener = null;
  return WDContracts.call("GET", "/" + contractId + "/files/" + f.id).then(function (r) { return r.arrayBuffer(); }).then(function (b) {
    var url = URL.createObjectURL(new Blob([b], { type: type || "application/octet-stream" }));
    if (tab && !tab.closed) tab.location.replace(url);
    else { var a = document.createElement("a"); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }).catch(function (e) { if (tab) tab.close(); toast(e.message, "error"); });
}
function CtFile(p) {
  var s = useState(false), busy = s[0], setBusy = s[1];
  return h("button", { type: "button", className: "btn sm t", disabled: busy, title: p.file.name + " · " + ctSize(p.file.size), "aria-label": tr("Open {name}", { name: p.file.name }), style: { maxWidth: 230 },
    onClick: function () { setBusy(true); ctOpenFile(p.contractId, p.file).then(function () { setBusy(false); }); } },
    h(Icon, { n: /\.(pdf|docx?)$/i.test(p.file.name) ? "file" : "clip", size: 14 }),
    React.createElement("bdi", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, p.file.name));
}

function ContractEditor(p) {
  var db = p.db, s = useState(Object.assign({ who: p.value.userId || (p.value.id && p.value.personName ? "other" : "") }, p.value)), f = s[0], set = s[1];
  var es = useState({}), errs = es[0], setErrs = es[1];
  var as = useState([]), added = as[0], setAdded = as[1];
  var rs = useState([]), removed = rs[0], setRemoved = rs[1];
  var bs = useState(false), busy = bs[0], setBusy = bs[1];
  var ms = useState(""), fail = ms[0], setFail = ms[1];
  var pick = useRef(null);
  function up(o) { set(Object.assign({}, f, o)); setErrs({}); }
  function choose(id) {
    var u = byId(db.users, id), o = { who: id };
    if (u) { o.engagement = ctEngagement(u); if (!f.id) o.kind = o.engagement === "founder" ? "founders" : o.engagement === "contractor" ? "contractor" : "employment"; }
    up(o);
  }
  function addFiles(list) {
    var ok = [];
    Array.prototype.forEach.call(list, function (x) {
      if (!CT_FILE.test(x.name)) toast("Attach a PDF, a Word document or an image.", "error");
      else if (x.size > CT_MAX) toast("The file is larger than 20 MB.", "error");
      else if (!x.size) toast("The file is empty.", "error");
      else ok.push(x);
    });
    setAdded(added.concat(ok));
  }
  function save() {
    var u = byId(db.users, f.who), e = {}, name = u ? u.fullName : String(f.personName || "").trim(), title = String(f.title || "").trim();
    if (!f.who) e.who = "Choose a person."; else if (!name) e.personName = "Write the person's name.";
    if (!f.kind) e.kind = "Required.";
    if (f.startDate && f.endDate && f.endDate < f.startDate) e.endDate = "The end date is before the start date.";
    setErrs(e); if (Object.keys(e).length) return;
    setBusy(true); setFail("");
    var id = f.id || crypto.randomUUID();
    WDContracts.json("PUT", "/" + id, { rev: f.rev || 0, userId: u ? u.id : "", personName: name, engagement: f.engagement, kind: f.kind, title: title, signedDate: f.signedDate, startDate: f.startDate, endDate: f.endDate, notes: f.notes }).then(function (r) {
      /* from here on the contract exists: trying again continues with what is left */
      var left = added.slice(), gone = removed.slice(), files = (f.files || []).slice(), step = Promise.resolve();
      added.forEach(function (x) { step = step.then(function () { return WDContracts.json("PUT", "/" + id + "/files?name=" + encodeURIComponent(x.name), x); }).then(function (y) { left.shift(); files.push(y); }); });
      removed.forEach(function (x) { step = step.then(function () { return WDContracts.call("DELETE", "/" + id + "/files/" + x); }).then(function () { gone.shift(); files = files.filter(function (y) { return y.id !== x; }); }); });
      return step.then(function () { toast("Contract saved.", "ok"); p.onSaved(); }, function (err) {
        set(Object.assign({}, f, { id: id, rev: r.rev, files: files })); setAdded(left); setRemoved(gone); setBusy(false);
        setFail(tr("The details were saved, but a file wasn't: {why}", { why: WDI18N.t(err.message) })); p.onChanged();
      });
    }, function (err) { setBusy(false); setFail(err.message); });
  }
  var people = db.users.filter(function (u) { return !u.pendingActivation; }).map(function (u) { return { value: u.id, label: userName(db, u.id) }; }).sort(function (a, b) { return a.label.localeCompare(b.label); });
  if (f.userId && !byId(db.users, f.userId)) people.push({ value: f.userId, label: f.personName });
  var row = function (key, name, size, note, onRemove) {
    return h("div", { key: key, className: "row", style: { gap: 8, flexWrap: "nowrap", padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 10 } },
      h(Icon, { n: "file", size: 16 }), React.createElement("bdi", { className: "grow", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, name),
      note ? h(Chip, { k: "gr" }, note) : null, h("span", { className: "cap tnum", dir: "ltr" }, ctSize(size)),
      h(Btn, { sm: true, kind: "t", disabled: busy, title: "Remove", "aria-label": tr("Remove file {name}", { name: name }), onClick: onRemove }, h(Icon, { n: "close", size: 14 })));
  };
  var close = busy ? null : p.onClose;
  return h(Modal, { title: f.id ? "Edit contract" : "New contract", size: "md", onClose: close,
    footer: [
      p.value.id ? h(Btn, { key: "d", kind: "d", disabled: busy, onClick: function () { p.onDelete(p.value); } }, "Delete contract") : null,
      h("div", { key: "g", className: "grow" }), h(Btn, { key: "c", disabled: busy, onClick: p.onClose }, "Cancel"),
      h(Btn, { key: "s", id: "ct-save", kind: "p", disabled: busy, onClick: save }, busy ? "Saving…" : "Save")] },
    h("div", { className: "col", style: { gap: 12 } },
      fail ? h("div", { className: "banner err", role: "alert" }, fail) : null,
      h("div", { className: "grid2" },
        h(Sel, { id: "ct-who", label: "Person", req: true, err: errs.who, value: f.who, placeholder: "—", options: people.concat([{ value: "other", label: WDI18N.t("Someone who isn't in the portal…") }]), onChange: function (e) { choose(e.target.value); } }),
        f.who === "other" ? h(Inp, { id: "ct-name", label: "Full name", req: true, err: errs.personName, value: f.personName || "", onChange: function (e) { up({ personName: e.target.value }); } }) : null,
        h(Sel, { id: "ct-eng", label: "Works as", value: f.engagement || "", placeholder: "—", options: CT_ENGAGEMENTS.map(ctOpt), onChange: function (e) { up({ engagement: e.target.value }); } }),
        h(Sel, { id: "ct-kind", label: "Type of agreement", req: true, err: errs.kind, value: f.kind || "", placeholder: "—", options: CT_KINDS.map(ctOpt), onChange: function (e) { up({ kind: e.target.value }); } }),
        h(Inp, { id: "ct-title", label: "Title", value: f.title || "", placeholder: "e.g. Employment agreement 2027", onChange: function (e) { up({ title: e.target.value }); } }),
        h(Inp, { id: "ct-signed", label: "Signed on", type: "date", value: f.signedDate || "", onChange: function (e) { up({ signedDate: e.target.value }); } }),
        h(Inp, { id: "ct-start", label: "Starts on", type: "date", value: f.startDate || "", onChange: function (e) { up({ startDate: e.target.value }); } }),
        h(Inp, { id: "ct-end", label: "Ends on", type: "date", err: errs.endDate, value: f.endDate || "", onChange: function (e) { up({ endDate: e.target.value }); } })),
      h("div", { className: "cap" }, "Leave the end date empty for an agreement with no end date."),
      h(Field, { label: "Files" },
        h("div", { className: "col", style: { gap: 6 } },
          (f.files || []).filter(function (x) { return removed.indexOf(x.id) < 0; }).map(function (x) { return row(x.id, x.name, x.size, null, function () { setRemoved(removed.concat([x.id])); }); }),
          added.map(function (x, i) { return row("n" + i, x.name, x.size, "will be added", function () { setAdded(added.filter(function (y) { return y !== x; })); }); }),
          h("div", { className: "row", style: { gap: 10 } },
            h("input", { ref: pick, id: "ct-file", type: "file", multiple: true, accept: ".pdf,.doc,.docx,image/jpeg,image/png", className: "hidden", onChange: function (e) { addFiles(e.target.files); e.target.value = ""; } }),
            h(Btn, { sm: true, disabled: busy, onClick: function () { pick.current.click(); } }, IconLabel("clip", "Add files")),
            h("span", { className: "cap" }, "PDF, Word or an image, up to 20 MB each.")))),
      h(Txt, { id: "ct-notes", label: "Notes", rows: 3, value: f.notes || "", onChange: function (e) { up({ notes: e.target.value }); } })));
}
function ctOpt(x) { return { value: x.value, label: WDI18N.t(x.label) }; }

function ContractReaders(p) {
  var s = useState(p.readers), on = s[0], setOn = s[1], bs = useState(false), busy = bs[0], setBusy = bs[1];
  var mail = function (u) { return String(u.email || "").toLowerCase(); };
  var people = p.db.users.filter(function (u) { return u.isActive && !u.pendingActivation && p.founders.indexOf(mail(u)) < 0; });
  /* somebody named earlier who is no longer active in the portal is dropped at the next save */
  function save() {
    setBusy(true);
    WDContracts.json("PUT", "/access", { emails: on.filter(function (e) { return people.some(function (u) { return mail(u) === e; }); }) }).then(function () { toast("Saved.", "ok"); p.onSaved(); }, function (e) { setBusy(false); toast(e.message, "error"); });
  }
  return h(Modal, { title: "Who can see this", size: "sm", onClose: p.onClose,
    footer: [h("div", { key: "g", className: "grow" }), h(Btn, { key: "c", onClick: p.onClose }, "Cancel"), h(Btn, { key: "s", id: "ct-access-save", kind: "p", disabled: busy, onClick: save }, "Save")] },
    h("div", { className: "col", style: { gap: 10 } },
      h("p", { style: { margin: 0 } }, "The founders always can. Tick whoever else may read and download the contracts. They can't add, change or delete."),
      people.length ? people.map(function (u) {
        var e = mail(u);
        return h("label", { key: u.id, className: "row", style: { gap: 10, flexWrap: "nowrap", padding: "8px 10px", border: "1px solid var(--line)", borderRadius: 10, cursor: "pointer" } },
          h("input", { type: "checkbox", checked: on.indexOf(e) >= 0, onChange: function (ev) { setOn(ev.target.checked ? on.concat([e]) : on.filter(function (x) { return x !== e; })); } }),
          h("span", { className: "avatar" }, initialsOf(u.fullName)),
          h("span", { className: "col grow", style: { gap: 0 } }, h("b", null, userName(p.db, u.id)), u.jobTitle ? h("span", { className: "cap" }, u.jobTitle) : null));
      }) : h("div", { className: "empty" }, "There is nobody else in the portal yet.")));
}

function ContractsPanel(p) {
  var db = p.db;
  var s = useState(null), data = s[0], setData = s[1];
  var es = useState(null), err = es[0], setErr = es[1];
  var ed = useState(null), editing = ed[0], setEditing = ed[1];
  var as = useState(false), access = as[0], setAccess = as[1];
  var alive = useRef(true);
  function load() {
    setErr(null);
    return WDContracts.json("GET", "").then(function (d) { if (alive.current) setData(d); }, function (e) { if (alive.current) setErr(e.message); });
  }
  useEffect(function () { alive.current = true; if (IDPMs.on) load(); return function () { alive.current = false; }; }, []);
  var big = function (icon, title, text, action) {
    return h("div", { className: "col", style: { alignItems: "center", textAlign: "center", gap: 10, padding: "44px 20px" } },
      h("span", { style: { color: C.muted } }, h(Icon, { n: icon, size: 34 })), h("div", { className: "h2" }, title),
      text ? h("p", { className: "cap", style: { maxWidth: 460, margin: 0 } }, text) : null, action);
  };
  if (!IDPMs.on) return big("lock", "Contracts open only with a Microsoft sign-in", "The portal's server has to know for certain who is asking before it shows a contract, and the password sign-in can't prove that.",
    IDPMs.available ? h(Btn, { kind: "p", id: "ct-ms", onClick: function () { IDPMs.use(true); } }, "Sign in with Microsoft") : null);
  if (err && !data) return big("warn", "Contracts can't be opened right now", err, h(Btn, { onClick: load }, "Try again"));
  if (!data) return h("div", { className: "empty", role: "status" }, "Loading contracts…");

  var list = data.contracts, founder = data.founder;
  var rows = list.map(function (c) { return { c: c, st: ctState(c), name: ctPerson(db, c) }; }).sort(function (a, b) { return a.name.localeCompare(b.name) || a.st.order - b.st.order; });
  var n = function (id) { return rows.filter(function (r) { return r.st.id === id; }).length; };
  var without = db.users.filter(function (u) { return u.isActive && !u.pendingActivation && !list.some(function (c) { return c.userId === u.id && ctState(c).id !== "ended"; }); });
  function fresh(u) { var e = ctEngagement(u); setEditing({ userId: u ? u.id : "", engagement: e, kind: e === "founder" ? "founders" : e === "contractor" ? "contractor" : u ? "employment" : "" }); }
  function remove(c) {
    ask({ title: "Delete this contract?", message: tr("\u201c{title}\u201d of {name} and its files will be deleted for good. This can't be undone.", { title: ctTitle(c), name: ctPerson(db, c) }), okLabel: "Delete contract", danger: true }).then(function (yes) {
      if (!yes) return;
      WDContracts.call("DELETE", "/" + c.id).then(function () { setEditing(null); toast("Contract deleted.", "ok"); load(); }, function (e) { toast(e.message, "error"); });
    });
  }
  return h("div", { className: "col", style: { gap: 12 } },
    h("div", { className: "row", style: { gap: 9 } },
      h("div", { className: "row grow cap", style: { gap: 7, flexWrap: "nowrap", minWidth: 240 } }, h(Icon, { n: "lock", size: 15 }),
        h("span", null, founder ? "Only the founders and the people they choose can open this. The contracts are kept apart from the rest of the portal's data." : "You can read and download. Only the founders can add or change contracts.")),
      founder ? h(Btn, { sm: true, id: "ct-access", onClick: function () { setAccess(true); } }, IconLabel("user", "Who can see this"), data.readers.length ? h("span", { className: "badge" }, data.readers.length) : null) : null,
      founder ? h(Btn, { sm: true, kind: "p", id: "ct-new", onClick: function () { fresh(null); } }, "+ New contract") : null),
    rows.length ? h("div", { className: "row", style: { gap: 6 } },
      h(Chip, { k: "gr" }, tr("In force: {n}", { n: n("on") + n("soon") })), n("soon") ? h(Chip, { k: "amber" }, tr("Ending soon: {n}", { n: n("soon") })) : null, n("unsigned") ? h(Chip, { k: "amber" }, tr("Not signed: {n}", { n: n("unsigned") })) : null) : null,
    founder && without.length ? h("div", { className: "row", style: { gap: 6 } }, h("span", { className: "cap" }, "No contract on file", ":"),
      without.map(function (u) { return h(Btn, { key: u.id, sm: true, "aria-label": tr("Add a contract for {name}", { name: userName(db, u.id) }), title: tr("Add a contract for {name}", { name: userName(db, u.id) }), onClick: function () { fresh(u); } }, "+ ", userName(db, u.id)); })) : null,
    rows.length ? h("div", { style: { overflowX: "auto" } },
      h(STable, { id: "mgmt-contracts", grow: WDI18N.t("Agreement"), center: ["Works as", "Status", "Period"].map(WDI18N.t), className: "tbl mid" },
        h("thead", null, h("tr", null, ["Person", "Works as", "Agreement", "Period", "Status", "Files"].map(function (c, i) { return h("th", { key: i }, c); }), founder ? h("th", null, "") : null)),
        h("tbody", null, rows.map(function (r) {
          var c = r.c;
          return h("tr", { key: c.id },
            h("td", null, h("b", null, r.name)),
            h("td", null, ctLabel(CT_ENGAGEMENTS, c.engagement)),
            h("td", null, ctTitle(c), h("div", { className: "cap" }, c.title ? ctLabel(CT_KINDS, c.kind) : null, c.title && c.signedDate ? " · " : null, c.signedDate ? WDI18N.t("Signed on") + " " + il(c.signedDate) : null),
              c.notes ? h("div", { className: "cap", title: c.notes, style: { maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, c.notes) : null),
            h("td", { "data-sort": c.startDate || "", className: "tnum", style: { whiteSpace: "nowrap" } }, c.startDate ? il(c.startDate) : "—", h("div", { className: "cap" }, c.endDate ? "– " + il(c.endDate) : "No end date")),
            h("td", { "data-sort": r.st.order }, h(Chip, { k: r.st.k }, r.st.label)),
            h("td", null, c.files.length ? h("div", { className: "col", style: { gap: 4, alignItems: "flex-start" } }, c.files.map(function (f) { return h(CtFile, { key: f.id, contractId: c.id, file: f }); })) : h("span", { className: "cap" }, "—")),
            founder ? h("td", null, h(Btn, { sm: true, kind: "t", className: "tap", title: "Edit contract", "aria-label": "Edit contract", onClick: function () { setEditing(Object.assign({}, c)); } }, h(Icon, { n: "edit", size: 16 }))) : null);
        })))) : big("file", "No contracts yet", founder ? "Add the first one: choose the person, the type of agreement and the dates, and attach the signed file." : null),
    editing ? h(ContractEditor, { key: editing.id || "new", db: db, value: editing, onClose: function () { setEditing(null); }, onChanged: load, onDelete: remove, onSaved: function () { setEditing(null); load(); } }) : null,
    access ? h(ContractReaders, { db: db, founders: data.founders, readers: data.readers, onClose: function () { setAccess(false); }, onSaved: function () { setAccess(false); load(); } }) : null);
}
