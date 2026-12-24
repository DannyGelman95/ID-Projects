"use strict";
/* node employee-portal/expenses/calc.test.js */
const assert = require("assert"), C = require("./calc.js"), S = { form: "sole", vat: "licensed" };
let n = 0; const E = o => Object.assign({ id: "e" + ++n, date: "2026-07-01", cur: "ILS", doc: "taxrec" }, o);
const one = (o, s) => { const e = E(o); return C.all([e], s || S)[e.id]; };
let r = one({ cat: "saas", amount: 118 }); assert.deepEqual([r.vat, r.vatDed, r.base, r.rec], [18, 18, 100, 100]);
r = one({ cat: "saas", amount: 118 }, { form: "partnership", vat: "exempt" }); assert.deepEqual([r.vatDed, r.rec], [0, 118]);
r = one({ cat: "saas", amount: 118 }, { form: "partnership", vat: "licensed" }); assert.deepEqual([r.vatDed, r.rec], [18, 100]);
r = one({ cat: "saas", amount: 118 }, { form: "company", vat: "exempt" }); assert.equal(r.vatDed, 18);
r = one({ cat: "saas", amount: 118, doc: "receipt" }); assert.deepEqual([r.vat, r.rec], [0, 118]);
r = one({ cat: "saas", amount: 118, doc: "none" }); assert.deepEqual([r.rec, r.pending, r.vatDed], [0, 118, 0]);
r = one({ cat: "saas", amount: 118, refund: true }); assert.deepEqual([r.vatDed, r.rec], [-18, -100]);
r = one({ cat: "refresh", amount: 118 }); assert.deepEqual([r.vatDed, r.rec], [0, 94.4]);
r = one({ cat: "car", amount: 1180, opt: "own" }); assert.deepEqual([r.vatDed, r.rec], [120, 477]);
r = one({ cat: "car", amount: 1180, opt: "own", use: "minor" }); assert.deepEqual([r.vatDed, r.rec], [45, 510.75]);
r = one({ cat: "meals", amount: 300, opt: "il" }); assert.equal(r.rec, 0);
r = one({ cat: "home", amount: 1000, biz: 25, doc: "other" }); assert.equal(r.rec, 250);
/* allocation number: 5,000 before VAT is still fine, above it is not */
assert.equal(C.needsAllocation(E({ amount: 5900 })), false); assert.equal(C.needsAllocation(E({ amount: 5901.18 })), true);
assert.equal(C.needsAllocation(E({ amount: 5901.18, date: "2026-05-31" })), false);
r = one({ cat: "sub", amount: 11800 }); assert.deepEqual([r.vatDed, r.rec, r.need.length], [0, 10000, 1]);
r = one({ cat: "sub", amount: 11800, alloc: "123" }); assert.deepEqual([r.vatDed, r.rec], [1800, 10000]);
/* before the business opened */
r = one({ cat: "saas", amount: 118, date: "2026-01-05" }, { form: "company", opened: "2026-03-01" }); assert.equal(r.vatDed, 0);
/* phone: half, until half passes 1,380 a year; every line on its own */
let a = E({ cat: "mobile", amount: 1000, doc: "receipt", who: "דני" }), b = E({ cat: "mobile", amount: 1000, doc: "receipt", who: " דני " }), c = E({ cat: "mobile", amount: 1000, doc: "receipt", who: "ינון" });
let o = C.all([a, b, c], S); assert.deepEqual([o[a.id].rec, o[c.id].rec], [500, 500]);
b.amount = 3000; o = C.all([a, b, c], S); assert.equal(o[a.id].rec + o[b.id].rec, 2620); assert.equal(o[c.id].rec, 500);
/* gifts */
a = E({ cat: "gifts", amount: 200, doc: "receipt", who: "לקוח" }); b = E({ cat: "gifts", amount: 200, doc: "receipt", who: "לקוח" });
o = C.all([a, b], S); assert.equal(o[a.id].rec + o[b.id].rec, 240);
/* lodging abroad 2026: 10 nights at $400 → 7×365 + 3×273.75 */
r = one({ cat: "hotelab", amount: 4000, cur: "USD", rate: 1, nights: 10, trip: "x", doc: "foreign" }); assert.equal(r.rec, 3376.25);
a = E({ cat: "hotelab", amount: 2000, cur: "USD", rate: 1, nights: 5, trip: "x", doc: "foreign" }); b = E({ cat: "hotelab", amount: 2000, cur: "USD", rate: 1, nights: 5, trip: "x", doc: "foreign", date: "2026-07-06" });
o = C.all([a, b], S); assert.equal(o[a.id].rec + o[b.id].rec, 3376.25);
r = one({ cat: "hotelab", amount: 1800, cur: "USD", rate: 1, nights: 10, trip: "y", doc: "foreign" }); assert.equal(r.rec, 7 * 180 + 3 * 160);
r = one({ cat: "perdiem", amount: 1000, cur: "USD", rate: 1, days: 5, opt: "with", doc: "foreign" }); assert.equal(r.rec, 510);
r = one({ cat: "hotel", amount: 200 * 4, usd: 4, nights: 1, far: true, doc: "receipt" }); assert.equal(r.rec, 640);
/* depreciation: whole life adds up to the cost, and stops */
a = E({ cat: "equip", asset: "computer", amount: 3540, date: "2026-01-01" });
let y = v => C.report([a], S, v + "-01-01", v + "-12-31").T.dep;
assert.equal(y(2026), 990); assert.equal(y(2027), 990); assert.equal(y(2029), 30); assert.equal(y(2030), 0);
a.date = "2026-07-02"; assert.ok(Math.abs(y(2026) - 990 * 183 / 365) < .02);
let h1 = C.report([a], S, "2026-01-01", "2026-08-31").T.dep, h2 = C.report([a], S, "2026-09-01", "2026-12-31").T.dep; assert.ok(Math.abs(h1 + h2 - y(2026)) < .02);
a.asset = "car"; r = C.all([a], S)[a.id]; assert.equal(r.vatDed, 0);
/* report totals and who paid */
r = C.report([E({ cat: "saas", amount: 118, paid: "u1" }), E({ cat: "saas", amount: 118, doc: "none" }), E({ cat: "saas", amount: 118, date: "2025-12-31" })], S, "2026-01-01", "2026-12-31");
assert.deepEqual([r.rows.length, r.T.total, r.T.vatDed, r.T.pending, r.T.missing, r.paid.u1], [2, 100, 18, 118, 1, 118]);
console.log("calc: all checks passed");
