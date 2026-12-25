// All the sums. No screen, no language: everything here can be tested with `npm test`.
export const n = v => { const x = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(x) ? x : 0 };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- starter ---------- */
// Water per 1 part of flour in each kind of starter.
export const TYPES = { licoli: 1, semi: .7, solido: .5 };
// Same fermented flour, different water: what to weigh, and how the water in the dough changes.
export function convert(g, from, to) {
  const flour = g / (1 + TYPES[from]);
  return { g: flour * (1 + TYPES[to]), flour, water: flour * (TYPES[from] - TYPES[to]) };
}
// 1:f feeding that gives `need` grams to use and `keep` grams to carry on with.
export function feed(need, keep, f, type) {
  const w = f * TYPES[type], old = (need + keep) / (1 + f + w);
  return { old, flour: old * f, water: old * w, total: need + keep };
}
// Hours to the peak. Fixed point: 1:1 at 26-28 °C takes about 4 hours. More new flour means more time,
// and every 10 degrees less makes it about 2.2 times slower. `own` is the correction measured by the user.
const A = 2.4, B = 1.455, Q = 2.2;
export const speed = t => Math.pow(Q, (27 - clamp(t, 4, 32)) / 10);
export const peak = (f, t, own = 1) => (A + B * Math.log(1 + 2 * f)) * speed(t) * own;
export const ratioFor = (h, t, own = 1) => (Math.exp((h / speed(t) / own - A) / B) - 1) / 2;

/* ---------- water ---------- */
export const waterTemp = (want, room, flour, rub) => want * 3 - room - flour - rub;
export const preWater = (kind, room, flour) => (kind === 'biga' ? 55 : 70) - room - flour;
export const hydration = (flour, water, st, type) => { const f = st / (1 + TYPES[type]), F = flour + f; return F > 0 ? (water + st - f) / F * 100 : 0 };

/* ---------- pre-ferments ---------- */
export const YEAST = { fresh: 1, instant: 1 / 3, active: 1 / 2 };
// In a biga instant yeast counts as half of fresh: Nicolò's own rule.
export const yeastFor = (yk, biga) => biga && yk === 'instant' ? 1 / 2 : YEAST[yk] ?? 1;
// Fresh yeast on the flour. Biga 1 %; poolish from 2.5 % (1-2 hours) to 0.1 % (15-18 hours).
export const poolishYeast = h => 2.5 * Math.exp(-Math.log(25) / 15 * (clamp(h, 1.5, 16.5) - 1.5));
export function preferment(kind, flour, h, yeast) {
  const p = kind === 'biga' ? 1 : poolishYeast(h);
  return { flour, water: flour * (kind === 'biga' ? .45 : 1), yeast: flour * p / 100 * yeastFor(yeast, kind === 'biga'), p };
}

/* ---------- dough ---------- */
export const FLOURS = ['hv', 'hi', 'em', 'sp', 'ru', 'sv', 'du', 'by', 'ha'];
export const share = (r, ...k) => { const S = mixSum(r.mix) || 1; return k.reduce((a, x) => a + n(r.mix[x]), 0) / S * 100 };
export const isRye = r => share(r, 'ru', 'sv') >= 40, isDelicate = r => !isRye(r) && share(r, 'em', 'sp') >= 40;
export const shapeOf = r => r.shape || (r.kind !== 'biga' ? 'loaf' : r.tray ? 'tray' : 'flat');
export const BIGA_W = 45, BIGA_Y = 1;
export const mixSum = m => Object.values(m).reduce((a, b) => a + n(b), 0);
// Percentages on the flour in the bowl, starter counted apart, the way a baker writes them.
const partsPct = (r, y = 1) => 100 + r.water + r.extra / 2 + r.salt + r.oil + r.honey + r.inc + (r.kind === 'biga' ? r.biga * BIGA_Y / 100 * y : r.mad + r.yeast * y);
export const trayGrams = (a, b, round) => round ? Math.PI * a * a / 4 / 2 : a * b / 2;

// mode: pieces {pcs, g} · flour {flour} · starter {st} (ripe starter or ripe biga) · tray {w, l, round, trays}
export function flourFor(r, mode, v, type = 'licoli', yeast = 'fresh') {
  const y = yeastFor(yeast, r.kind === 'biga');
  if (mode === 'flour') return n(v.flour);
  if (mode === 'starter') return r.kind === 'biga' ? (r.biga ? n(v.st) / (1 + BIGA_W / 100 + BIGA_Y / 100 * y) / r.biga * 100 : 0) : (r.mad ? convert(n(v.st), type, 'licoli').g / r.mad * 100 : 0);
  const g = mode === 'tray' ? trayGrams(n(v.w), n(v.round ? v.w : v.l), v.round) * n(v.trays) : n(v.pcs) * n(v.g);
  return g / partsPct(r, y) * 100;
}
// Turns a recipe and an amount of flour into grams.
export function dough(r, F, type = 'licoli', yk = 'fresh') {
  const y = yeastFor(yk, r.kind === 'biga'), p = x => F * x / 100, S = mixSum(r.mix) || 100, mix = Object.entries(r.mix).filter(([, v]) => n(v) > 0).map(([k, v]) => ({ k, p: n(v) / S * 100 })), out = { F, pre: null, rows: [], extra: p(r.extra) };
  let water = p(r.water), yeast = 0, ff = 0;
  if (r.kind === 'biga') {
    // The strongest flour (first in the mix) goes in the biga; the delicate ones wait for the second dough.
    let left = r.biga; const inBiga = {}, order = [...mix].sort((a, b) => (b.k === 'hv') - (a.k === 'hv'));
    order.forEach(m => { const x = Math.min(left, m.p); inBiga[m.k] = x; left -= x });
    const bw = p(r.biga) * BIGA_W / 100, by = p(r.biga) * BIGA_Y / 100 * y;
    out.pre = { rows: [...mix.filter(m => inBiga[m.k] > .01).map(m => ({ k: m.k, g: p(inBiga[m.k]), p: inBiga[m.k] })), { k: 'water', g: bw, p: r.biga * BIGA_W / 100 }, { k: 'yeast', g: by, p: r.biga * BIGA_Y / 100 * y }] };
    out.pre.total = out.pre.rows.reduce((a, x) => a + x.g, 0);
    out.rows.push({ k: 'biga', g: out.pre.total });
    mix.forEach(m => { const x = m.p - (inBiga[m.k] || 0); if (x > .01) out.rows.push({ k: m.k, g: p(x), p: x }) });
    water -= bw; yeast = by;
  } else {
    mix.forEach(m => out.rows.push({ k: m.k, g: p(m.p), p: m.p }));
    const c = convert(p(r.mad), 'licoli', type); ff = c.flour; water += c.water;
    out.st = { g: c.g, flour: ff, water: c.g - ff };
    if (r.mad) out.rows.push({ k: 'starter', g: c.g, p: F ? c.g / F * 100 : 0 });
    yeast = p(r.yeast) * y; if (r.yeast) out.rows.push({ k: 'yeast', g: yeast, p: r.yeast * y });
  }
  const iw = out.rows.findIndex(x => !FLOURS.includes(x.k) && x.k !== 'biga'), at = iw < 0 ? out.rows.length : iw;
  out.rows.splice(at, 0, { k: 'water', g: water, p: F ? water / F * 100 : 0 });
  if (r.salt) out.rows.push({ k: 'salt', g: p(r.salt), p: r.salt });
  if (r.honey) out.rows.push({ k: 'honey', g: p(r.honey), p: r.honey });
  if (r.oil) out.rows.push({ k: 'oil', g: p(r.oil), p: r.oil });
  if (r.inc) out.rows.push({ k: 'inc', g: p(r.inc), p: r.inc });
  out.water = water;
  out.min = out.rows.reduce((a, x) => a + x.g, 0); out.max = out.min + out.extra; out.total = (out.min + out.max) / 2;
  const W = p(r.water) + ff, T = F + (r.kind === 'biga' ? 0 : ff), ow = r.kind === 'biga' ? p(r.water) : p(r.mad) / 2 + p(r.water);
  const fl = r.kind === 'biga' ? F : F + p(r.mad) / 2; out.hyd = fl ? [ow / fl * 100, (ow + out.extra) / fl * 100] : [0, 0];
  return out;
}

/* ---------- time ---------- */
// First rise, until the line says double. Only an estimate for planning: the line decides.
export function bulk(r, t) {
  const s = speed(t) / speed(26); if (r.kind === 'biga') return 1.7 * s; if (r.yeast) return 1.6 / Math.sqrt(r.yeast) * s;
  return 4.7 * Math.sqrt(20 / clamp(r.mad, 5, 50)) * s;
}
export const finalProof = (r, t) => (r.kind === 'biga' || shapeOf(r) !== 'loaf' && r.yeast ? 1 : r.yeast ? .9 : 2) * speed(t) / speed(26);
// Steps with their hours, last one first when you count back from the time you want the bread.
export function plan(steps, end) { let t = +end; return [...steps].reverse().map(s => { const stop = t; t -= s.h * 36e5; return { ...s, start: t, stop } }).reverse() }

/* ---------- flour ---------- */
export const PROT = { siktet: 12, sammalt: 13, emmer: 13, spelt: 14, rug: 9, svedjerug: 9, bygg: 10, havre: 13 };
export function blend(L) {
  const S = L.reduce((a, x) => a + n(x.p), 0) || 1, q = f => L.reduce((a, x) => a + n(x.p) / S * f(x), 0);
  return { sum: L.reduce((a, x) => a + n(x.p), 0), prot: q(x => n(x.prot)), whole: q(x => x.whole ? 100 : 0), rye: q(x => /rug/.test(x.k) ? 100 : 0), weak: q(x => /rug|bygg|havre/.test(x.k) ? 100 : 0), soft: q(x => /emmer|spelt/.test(x.k) ? 100 : 0) };
}
export const skala = w => w < 25 ? 0 : w < 50 ? 1 : w < 75 ? 2 : 3;
// The other way round: from the time you start to the time it should be ready.
export function planFrom(steps, start) { let t = +start; return steps.map(s => { const a = t; t += s.h * 36e5; return { ...s, start: a, stop: t } }) }
// First rise when the dough leaves the bowl at `dough` °C in a room at `room` °C. It drifts towards the room, a big one
// more slowly than a small one, and the yeast follows the temperature hour by hour. Still an estimate.
export function bulkFrom(r, dough, room, kg = 1.5) {
  const need = bulk(r, 26), tau = clamp(3 * Math.sqrt(Math.max(kg, .1)), 1.5, 12), dt = .05; let done = 0, h = 0;
  while (done < 1 && h < 72) { done += dt / (need * speed(room + (dough - room) * Math.exp(-h / tau)) / speed(26)); h += dt }
  return h;
}
// What the dough really reaches when the water can only be between 1 and 40 °C.
export function waterPlan(want, room, flour, rub) { const raw = waterTemp(want, room, flour, rub), use = clamp(raw, 1, 40); return { raw, use, dough: (use + room + flour + rub) / 3 } }
// Heat of the mixer, from the temperature measured at the end.
export const rubFrom = (measured, room, flour, water) => clamp(measured * 3 - room - flour - water, -10, 30);
