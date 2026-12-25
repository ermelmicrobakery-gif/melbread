// Production for one market: orders read from Melbook, extras added here, one plan for all the breads.
import * as C from './core.js';
import { steps } from './steps.js';
const n = C.n;
// Orders and planned pieces come from Melbook, less what is already in stock; extras for free sale are added here.
export function pieces(day, map, extra = {}) {
  return Object.keys(map).filter(ref => map[ref].rec).map(ref => {
    const x = (day.list || []).find(l => l.ref === ref) || { need: 0, orders: 0, make: 0 }, more = Math.max(0, n(extra[ref]));
    return { ref, orders: x.orders, desk: x.need - x.orders, stock: x.need - x.make, extra: more, total: Math.ceil(x.make - 1e-9) + more, done: !!x.done };
  });
}
export function batch(list, map, find, type, yeast) {
  const items = list.filter(x => x.total > 0 && !x.done).map(x => ({ ...x, r: find(map[x.ref].rec), g: n(map[x.ref].g) })).filter(x => x.r && x.g > 0).map(x => ({ ...x, d: C.dough(x.r, C.flourFor(x.r, 'pieces', { pcs: x.total, g: x.g }, type, yeast), type, yeast) }));
  const sum = {}; items.forEach(x => { x.d.rows.forEach(q => { sum[q.k] = (sum[q.k] || 0) + q.g }); sum.extra = (sum.extra || 0) + x.d.extra });
  return { items, sum, pcs: items.reduce((a, x) => a + x.total, 0), kg: items.reduce((a, x) => a + x.d.total, 0) / 1000 };
}
// The market's opening time, read from Melbook's free text ("10:30-15:30 · ..."), or 10:00.
export function opens(day) {
  const t = (day.events || []).map(e => String(e.time || '').match(/(?:^|\D)([01]?\d|2[0-3])[:. ]([0-5]\d)(?!\d)/)).filter(Boolean).map(m => m[1].padStart(2, '0') + ':' + m[2]).sort()[0] || '10:00';
  return new Date(day.date + 'T' + t);
}
// Counted back from `end`. All the loads bake one after the other. With a night in the fridge every bread is mixed
// together and the fridge takes up the difference, as long as it stays within 24 hours.
export const MAXCOLD = 24;
export function schedule(items, end, o) { // o: {t, cold, cap, peakH}
  const loads = Math.max(1, Math.ceil(items.reduce((a, x) => a + x.total, 0) / Math.max(1, o.cap || 12)));
  const make = (x, cold) => steps(x.r, { t: o.t, cold: o.cold, peakH: o.peakH, dough: o.dough, kg: x.d.total / 1000 }).filter(s => s.id !== 'feed').map(s => s.id === 'bake' ? { ...s, h: s.h * loads } : s.id === 'cold' && cold ? { ...s, h: cold } : s);
  let L = items.map(x => ({ x, p: C.plan(make(x), end) })); const first = Math.min(...L.map(l => l.p[0].start));
  L = L.map(l => { const c = l.p.find(s => s.id === 'cold'); if (!c) return l; const h = Math.min(MAXCOLD, c.h + (l.p[0].start - first) / 36e5); return { x: l.x, p: C.plan(make(l.x, h), end) } });
  const start = Math.min(...L.map(l => l.p[0].start)), rows = [];
  L.forEach(l => l.p.forEach(s => { const at = Math.round(s.start / 3e5) * 3e5, k = s.id + at, q = rows.find(r => r.k === k); if (q) { q.who.push(l.x); q.h = Math.max(q.h, s.h) } else rows.push({ k, id: s.id, n: s.n, at, h: s.h, hand: s.hand, who: [l.x] }) }));
  return { loads, start, feed: items.some(x => x.r.mad) ? Math.min(...L.filter(l => l.x.r.mad).map(l => l.p[0].start)) - o.peakH * 36e5 : 0, rows: rows.sort((a, b) => a.at - b.at) };
}
