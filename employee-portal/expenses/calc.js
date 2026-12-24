"use strict";
/* Applies rules.js to the recorded expenses. No page, no storage: tested by calc.test.js.
   EXCalc.all(entries, settings) → { id: result }   (yearly limits need all the entries together)
   result: gross, vat, vatDed, base (what is left after the deducted VAT), rec (recognized),
           pct, need [what is missing], notes [explanations] */
var EXCalc = (function (R) {
  function cat(id) { for (var i = 0; i < R.CATS.length; i++) if (R.CATS[i].id === id) return R.CATS[i]; return null; }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  function r2(n) { return Math.round((n + (n < 0 ? -1e-9 : 1e-9)) * 100) / 100; }
  function since(table, date) { for (var i = 0; i < table.length; i++) if (date >= table[i][0]) return table[i][1]; return null; }
  function vatRate(date) { return since(R.VAT, date) || 18; }
  function limits(year) {
    var ys = Object.keys(R.YEARS).map(Number).sort(), y = ys[0];
    ys.forEach(function (k) { if (k <= year) y = k; });
    return { v: R.YEARS[y], year: y, exact: y === year };
  }
  function option(c, e) { if (!c.options) return null; for (var i = 0; i < c.options.length; i++) if (c.options[i].id === e.opt) return c.options[i]; return c.options[0]; }
  function grossOf(e) { return r2((e.refund ? -1 : 1) * Math.abs(num(e.amount)) * (e.cur && e.cur !== "ILS" ? num(e.rate) : 1)); }
  function taxDoc(e) { return e.doc === "tax" || e.doc === "taxrec"; }
  function vatOf(e) {
    if (!taxDoc(e)) return 0;
    if (e.vat !== "" && e.vat != null) return r2((e.refund ? -1 : 1) * Math.abs(num(e.vat)));
    var v = vatRate(e.date); return r2(grossOf(e) * v / (100 + v));
  }
  function needsAllocation(e) { var t = since(R.ALLOCATION, e.date || ""); return taxDoc(e) && !e.refund && t != null && grossOf(e) - vatOf(e) > t; }
  function share(e) { return e.biz === "" || e.biz == null ? null : Math.min(100, Math.max(0, num(e.biz))) / 100; }
  function usdOf(e) { return e.cur === "USD" ? num(e.rate) : num(e.usd); }
  function exempt(S) { return S.vat === "exempt" && S.form !== "company"; }
  function key(s) { return String(s || "").trim().replace(/\s+/g, " ").toLowerCase(); }

  /* part of the VAT the category lets us deduct, before the document checks */
  function vatShare(c, o, e) {
    if (c.rule === "asset" && (R.ASSETS[e.asset] || {}).noVat) return 0;
    var m = o && o.vat != null ? o.vat : c.vat;
    if (typeof m === "number") return m / 100;
    if (m === "inv") return 1;
    if (m === "mix") return e.use === "main" ? 2 / 3 : e.use === "minor" ? 1 / 4 : 1;
    if (m === "mixcar") return e.use === "minor" ? 1 / 4 : 2 / 3;
    return 0;
  }

  /* lodging abroad and in Israel: one night's recognized cost in dollars */
  function nightAfterFirstWeek(cost, L) { return cost <= L.lodgeMin ? cost : Math.max(L.lodgeMin, 0.75 * Math.min(cost, L.lodgeMax)); }

  function days(a, b) { return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5); }
  function leap(y) { return y % 4 === 0 && y % 100 !== 0 || y % 400 === 0; }
  /* years in use from start up to and including the given day */
  function yearsUsed(start, to) {
    if (!start || to < start) return 0;
    var sum = 0, y0 = +start.slice(0, 4), y1 = +to.slice(0, 4);
    for (var y = y0; y <= y1; y++) {
      var a = y === y0 ? start : y + "-01-01", b = y === y1 ? to : y + "-12-31";
      sum += (days(a, b) + 1) / (leap(y) ? 366 : 365);
    }
    return sum;
  }
  function dayBefore(d) { return new Date(Date.parse(d + "T00:00:00Z") - 864e5).toISOString().slice(0, 10); }
  /* recognized depreciation of an asset between two dates (inclusive) */
  function depreciation(e, r, from, to) {
    if (r.blocked) return 0;
    var a = R.ASSETS[e.asset]; if (!a) return 0;
    var start = e.inUse || e.date;
    function upTo(d) { return Math.min(r.base, r.base * a.rate / 100 * yearsUsed(start, d)); }
    return r2((upTo(to) - upTo(dayBefore(from))) * r.assetShare);
  }

  function all(entries, S) {
    S = S || {};
    var out = {}, phones = {}, gifts = {}, trips = {};
    entries.forEach(function (e) {
      var c = cat(e.cat), r = out[e.id] = { gross: grossOf(e), vat: 0, vatDed: 0, base: 0, rec: 0, pct: null, need: [], notes: [], blocked: false, pending: 0 };
      if (!c) { r.need.push("לבחור סוג הוצאה"); r.blocked = true; return; }
      var o = option(c, e), year = +String(e.date).slice(0, 4), L = limits(year), needAlloc;
      r.vat = vatOf(e);
      var early = !!(S.opened && e.date < S.opened);
      var s = vatShare(c, o, e);
      if (e.fixVat !== "" && e.fixVat != null) { s = Math.min(100, Math.max(0, num(e.fixVat))) / 100; r.notes.push("קיזוז המע״מ נקבע ידנית"); }
      else if (early && r.vat && s) { s = 0; r.notes.push("חשבונית מלפני פתיחת העסק: המע״מ לא קוזז, לבדוק עם רואה החשבון"); }
      if (exempt(S)) s = 0;
      var held = 0; needAlloc = needsAllocation(e);
      if (needAlloc && s && !String(e.alloc || "").trim()) { held = r2(r.vat * s); s = 0; r.need.push("מספר הקצאה: בלעדיו אי אפשר לקזז את המע״מ"); }
      if (e.cur && e.cur !== "ILS" && !num(e.rate)) { r.need.push("שער המרה לשקלים"); r.blocked = true; }
      if (!e.doc || e.doc === "none") { r.need.push("חשבונית או קבלה"); r.blocked = true; s = 0; }
      r.vatDed = r2(r.vat * s); r.base = r2(r.gross - r.vatDed - held);   // VAT waiting for an allocation number is neither deducted nor an expense
      if (early) r.notes.push("הוצאה מלפני פתיחת העסק");
      if (!L.exact && /^(phone|gift|lodge|perdiem|carAbroad)/.test(c.rule)) r.notes.push("חושב לפי הסכומים של " + L.year + ", כי הסכומים של " + year + " עוד לא הוזנו");

      var fixed = e.fix !== "" && e.fix != null;
      if (c.rule === "asset") {
        var a = R.ASSETS[e.asset];
        if (!a) { r.need.push("סוג הציוד"); r.blocked = true; return; }
        var b = share(e); r.assetShare = (fixed ? num(e.fix) / 100 : (b == null ? 1 : b) * (a.recog || 100) / 100);
        if (fixed) r.notes.push("אחוז ההכרה נקבע ידנית");
        r.asset = true; r.rec = depreciation(e, r, year + "-01-01", year + "-12-31");
        r.notes.push("פחת " + a.rate + "% לשנה"); return;
      }
      if (fixed) { r.rec = r.base * Math.min(100, Math.max(0, num(e.fix))) / 100; r.notes.push("אחוז ההכרה נקבע ידנית"); return; }

      if (c.rule === "pct") r.rec = r.base * c.pct / 100;
      else if (c.rule === "options") r.rec = r.base * o.pct / 100;
      else if (c.rule === "bizpct") { var bp = share(e); r.rec = r.base * (bp == null ? c.def / 100 : bp); }
      else if (c.rule === "phone") {
        if (e.staff) { r.rec = r.base; r.notes.push("טלפון של עובד שכיר מוכר במלואו"); return; }
        if (!key(e.who)) r.need.push("של מי הקו");
        r.rec = r.base / 2;
        if (!r.blocked) { var pk = year + "|" + key(e.who); (phones[pk] = phones[pk] || { L: L.v, list: [] }).list.push(r); }
      } else if (c.rule === "gift") {
        if (!key(e.who)) { r.need.push("שם מקבל המתנה"); r.blocked = true; r.rec = r.base; return; }
        var usd = usdOf(e);
        if (e.abroad && !usd) { r.need.push("שער הדולר"); r.blocked = true; return; }
        if (r.blocked) { r.rec = Math.min(r.base, e.abroad ? L.v.giftUsd * usd : L.v.gift); return; }
        var gk = year + "|" + key(e.who) + "|" + !!e.abroad;
        (gifts[gk] = gifts[gk] || { cap: e.abroad ? L.v.giftUsd * usd : L.v.gift, usd: !!e.abroad, list: [] }).list.push(r);
      } else {
        var u = usdOf(e), n = Math.max(0, num(c.nights ? e.nights : e.days)), up = e.dear ? 1.25 : 1;
        if (!u) { r.need.push("שער הדולר"); r.blocked = true; }
        if (!n) { r.need.push(c.nights ? "מספר לילות" : "מספר ימים"); r.blocked = true; }
        if (!u || !n) return;
        if (r.base <= 0) { r.rec = r.base; return; }
        if (c.rule === "lodgeIL") {
          if (!e.far) { r.rec = 0; r.notes.push("לינה במרחק של פחות מ־100 ק״מ לא מוכרת בדרך כלל"); return; }
          r.rec = Math.min(r.base, nightAfterFirstWeek(r.base / u / n, L.v) * n * u);
        } else if (c.rule === "perdiem") r.rec = Math.min(r.base, (o.id === "without" ? L.v.perDiemNoLodge : L.v.perDiem) * up * n * u);
        else if (c.rule === "carAbroad") r.rec = Math.min(r.base, L.v.carUsd * n * u);
        else if (c.rule === "lodgeAbroad") {
          if (!key(e.trip)) r.need.push("שם הנסיעה");
          var tk = year + "|" + (key(e.trip) || e.id);
          (trips[tk] = trips[tk] || []).push({ r: r, e: e, n: n, u: u, up: up, L: L.v });
        }
      }
    });

    /* mobile phone: per line and year, the unrecognized part is half of the cost or the yearly amount, whichever is lower */
    Object.keys(phones).forEach(function (k) {
      var g = phones[k], t = g.list.reduce(function (a, r) { return a + r.base; }, 0), off = Math.min(g.L.phone, t / 2);
      g.list.forEach(function (r) { r.rec = t > 0 ? r.base * (t - off) / t : 0; });
    });
    /* gifts: a yearly amount per recipient */
    Object.keys(gifts).forEach(function (k) {
      var g = gifts[k], t = g.list.reduce(function (a, r) { return a + r.base; }, 0), f = t > 0 ? Math.min(1, g.cap / t) : 0;
      g.list.forEach(function (r) { r.rec = r.base * f; if (f < 1) r.notes.push("מוגבל ל־" + Math.round(g.cap) + " ₪ לשנה למקבל"); });
    });
    /* lodging abroad: the first seven nights of a trip, then the rest (over 90 nights: a flat limit) */
    Object.keys(trips).forEach(function (k) {
      var list = trips[k].sort(function (a, b) { return a.e.date < b.e.date ? -1 : a.e.date > b.e.date ? 1 : 0; });
      var total = list.reduce(function (a, x) { return a + x.n; }, 0), used = 0;
      list.forEach(function (x) {
        var cost = x.r.base / x.u / x.n, L = { lodgeMin: x.L.lodgeMin * x.up, lodgeMax: x.L.lodgeMax * x.up };
        var first = total > 90 ? 0 : Math.max(0, Math.min(x.n, 7 - used)); used += x.n;
        var rest = total > 90 ? Math.min(cost, L.lodgeMin) : nightAfterFirstWeek(cost, L);
        x.r.rec = Math.min(x.r.base, (first * Math.min(cost, L.lodgeMax) + (x.n - first) * rest) * x.u);
      });
    });

    entries.forEach(function (e) {
      var r = out[e.id]; r.rec = r2(r.rec);
      /* without a document (or a needed detail) nothing is counted; pending = what it would add */
      if (r.blocked) { r.pending = r.rec; r.rec = 0; }
      r.pct = r.base && !r.asset ? Math.round(r.rec / r.base * 100) : null;
    });
    return out;
  }

  /* everything that belongs to a period: entries dated in it, and depreciation of equipment bought up to its end */
  function report(entries, S, from, to) {
    var res = all(entries, S), rows = [], assets = [], cats = {}, paid = {}, T = { gross: 0, vat: 0, vatDed: 0, rec: 0, dep: 0, pending: 0, missing: 0 };
    entries.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.created || "") < (b.created || "") ? -1 : 1; }).forEach(function (e) {
      var r = res[e.id], c = cat(e.cat), inside = e.date >= from && e.date <= to;
      if (r.asset && e.date <= to) { var d = depreciation(e, r, from, to); if (d || inside) assets.push({ e: e, r: r, dep: d }); T.dep += d; if (d && c) { var k = cats[c.id] = cats[c.id] || { c: c, n: 0, gross: 0, vatDed: 0, rec: 0 }; k.rec += d; } }
      if (!inside) return;
      rows.push({ e: e, r: r, c: c, n: rows.length + 1 });
      T.gross += r.gross; T.vat += r.vat; T.vatDed += r.vatDed; if (!r.asset) T.rec += r.rec; T.pending += r.pending; if (r.need.length) T.missing++;
      if (c) { var g = cats[c.id] = cats[c.id] || { c: c, n: 0, gross: 0, vatDed: 0, rec: 0 }; g.n++; g.gross += r.gross; g.vatDed += r.vatDed; if (!r.asset) g.rec += r.rec; }
      if (e.paid && e.paid !== "biz") paid[e.paid] = (paid[e.paid] || 0) + r.gross;
    });
    Object.keys(T).forEach(function (k) { T[k] = r2(T[k]); });
    T.total = r2(T.rec + T.dep);
    return { rows: rows, assets: assets, cats: R.CATS.filter(function (c) { return cats[c.id]; }).map(function (c) { return cats[c.id]; }), paid: paid, T: T };
  }
  return { cat: cat, exempt: exempt, all: all, report: report, option: option, vatOf: vatOf, grossOf: grossOf, vatRate: vatRate, needsAllocation: needsAllocation, limits: limits, taxDoc: taxDoc, depreciation: depreciation };
})(typeof EX_RULES !== "undefined" ? EX_RULES : require("./rules.js"));
if (typeof module !== "undefined") module.exports = EXCalc;
