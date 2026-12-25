import test from 'node:test'; import assert from 'node:assert'; import * as C from '../js/core.js'; import { RECIPES } from '../js/recipes.js';
const near = (a, b, e = .5) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`), g = (d, k) => d.find(x => x.k === k).g;
const R = id => RECIPES.find(r => r.id === id);
test('biga on 3 kg of flour matches the sheet used in the lab', () => {
  const r = { ...R('pinsa'), extra: 0 }, F = C.flourFor(r, 'flour', { flour: 3000 / .7 }), d = C.dough(r, F);
  near(d.pre.rows[0].g, 3000); near(g(d.pre.rows, 'water'), 1350); near(g(d.pre.rows, 'yeast'), 30); near(d.F, 4286, 1);
  near(g(d.rows, 'water') + 1350, 4286 * .73, 2); near(g(d.rows, 'salt'), 86, 1); near(g(d.rows, 'oil'), 86, 1);
  near(g(d.rows, 'em') + g(d.rows, 'hv'), 1286, 1); near(g(d.rows, 'em'), 857, 1);
});
test('60x40 tray takes 1200 g, a 20 cm round 157 g', () => { near(C.trayGrams(60, 40), 1200); near(C.trayGrams(20, 20, true), 157) });
test('every way of scaling lands on the target', () => {
  RECIPES.forEach(r => {
    near(C.dough(r, C.flourFor(r, 'pieces', { pcs: 6, g: 850 })).total, 5100, 1);
    near(C.dough(r, C.flourFor(r, 'tray', { w: 60, l: 40, trays: 2 })).total, 2400, 1);
    ['licoli', 'semi', 'solido'].forEach(t => { const d = C.dough(r, C.flourFor(r, 'starter', { st: 400 }, t), t); near(r.kind === 'biga' ? d.pre.total : d.st.g, 400, .1) });
  });
});
test('changing the kind of starter keeps weight and real hydration', () => {
  const r = R('land'), a = C.dough(r, 1000), b = C.dough(r, 1000, 'solido'); near(a.total, b.total, .01); near(a.st.flour, b.st.flour, .01); near(a.st.g, 200); near(b.st.g, 150); near(g(b.rows, 'water'), 700);
  near(a.hyd[0], 750 / 1100 * 100, .01); near(a.hyd[0], C.hydration(1000, 650, 200, 'licoli'), .01); near(b.hyd[0], C.hydration(1000, 700, 150, 'solido'), .01);
});
test('feeding', () => { const f = C.feed(1100, 0, 10, 'licoli'); near(f.old, 52.4); near(f.flour, 523.8); near(f.old + f.flour + f.water, 1100, .01) });
test('peak: fixed point, direction and inverse', () => {
  near(C.peak(1, 27), 4, .05); assert.ok(C.peak(10, 19) > 12 && C.peak(10, 19) < 14); assert.ok(C.peak(5, 27) < C.peak(10, 27)); assert.ok(C.peak(5, 20) > C.peak(5, 26));
  [1, 5, 10, 20].forEach(f => near(C.ratioFor(C.peak(f, 21, 1.2), 21, 1.2), f, .001));
});
test('water, yeast and the book example', () => { assert.equal(C.waterTemp(25, 22, 21, 10), 22); assert.equal(C.preWater('biga', 20, 20), 15); near(C.poolishYeast(1), 2.5, .01); near(C.poolishYeast(18), .1, .01); near(C.preferment('biga', 1000, 16, 'instant').yeast, 5, .01); near(C.preferment('poolish', 1000, 16.5, 'instant').yeast, .333, .01) });
test('plan counts back', () => { const p = C.plan([{ h: 1 }, { h: 2 }], new Date(2026, 0, 1, 10)); assert.equal(new Date(p[0].start).getHours(), 7); assert.equal(+p[0].stop, +p[1].start) });
test('blend', () => { const b = C.blend([{ k: 'siktet', p: 60, prot: 12 }, { k: 'rug', p: 40, prot: 9, whole: true }]); near(b.prot, 10.8, .01); assert.equal(C.skala(b.whole), 1); assert.equal(b.rye, 40) });

test('recipes from scratch: sane values, inside their own references, every combination scales', async () => {
  const { preset, ref, LIM } = await import('../js/recipes.js');
  for (const lift of ['madre', 'biga', 'yeast']) for (const shape of ['loaf', 'tray', 'flat']) for (const f of C.FLOURS) {
    const r = preset(lift, shape, f), R = ref(r), at = lift + shape + f; assert.equal(C.mixSum(r.mix), 100, at); assert.equal(C.shapeOf(r), shape);
    for (const k of ['water', 'extra', 'salt', 'oil', ...(lift === 'biga' ? ['biga'] : [lift === 'madre' ? 'mad' : 'yeast'])]) { assert.ok(r[k] >= R[k][0] && r[k] <= R[k][1], at + k); assert.ok(r[k] >= LIM[k][0] && r[k] <= LIM[k][1]) }
    near(C.dough(r, C.flourFor(r, 'pieces', { pcs: 3, g: 500 })).total, 1500, 1); assert.ok(C.bulk(r, 20) > 0);
  }
});

test('dry yeast: a third or a half of fresh, and the target weight still holds', () => {
  const r = { ...R('land'), mad: 0, yeast: 1.5 }, f = C.dough(r, 1000); near(g(f.rows, 'yeast'), 15, .01); near(g(C.dough(r, 1000, 'licoli', 'instant').rows, 'yeast'), 5, .01); near(g(C.dough(r, 1000, 'licoli', 'active').rows, 'yeast'), 7.5, .01);
  for (const y of ['fresh', 'instant', 'active']) for (const x of [r, R('pinsa'), R('rug')]) near(C.dough(x, C.flourFor(x, 'pieces', { pcs: 2, g: 800 }, 'licoli', y), 'licoli', y).total, 1600, .5);
  near(g(C.dough({ ...R('pinsa') }, 3000 / .7, 'licoli', 'instant').pre.rows, 'yeast'), 15, .01); near(g(C.dough({ ...R('pinsa') }, 3000 / .7, 'licoli', 'active').pre.rows, 'yeast'), 15, .01);
});

test('biga water is always 45 % of the biga flour, whatever else changes', () => { for (const b of [20, 50, 70, 100]) for (const w of [65, 73, 80]) for (const y of ['fresh', 'instant']) { const d = C.dough({ ...R('pinsa'), biga: b, water: w }, 1234, 'licoli', y); near(g(d.pre.rows, 'water') / (1234 * b / 100), .45, 1e-9) } });

test('planning from the start and from the end agree', () => { const S = [{ h: 12 }, { h: .5 }, { h: 7.4 }], a = C.planFrom(S, new Date(2026, 0, 1, 8)), b = C.plan(S, a.at(-1).stop); a.forEach((x, i) => { near(x.start, b[i].start, 1); near(x.stop, b[i].stop, 1) }) });

test('dough temperature changes the rise, and gives the plain estimate when it equals the room', () => {
  RECIPES.forEach(r => { near(C.bulkFrom(r, 21, 21, 2), C.bulk(r, 21), .1); assert.ok(C.bulkFrom(r, 26, 20, 2) < C.bulk(r, 20)); assert.ok(C.bulkFrom(r, 26, 20, 2) > C.bulk(r, 26)); assert.ok(C.bulkFrom(r, 18, 24, 2) > C.bulk(r, 24)); assert.ok(C.bulkFrom(r, 26, 20, 8) <= C.bulkFrom(r, 26, 20, 1)) });
});
test('water plan: book example, limits and learning the mixer', () => {
  const p = C.waterPlan(25, 22, 21, 10); assert.equal(p.raw, 22); near(p.dough, 25, .001); const h = C.waterPlan(27, 12, 12, 0); assert.equal(h.use, 40); near(h.dough, 64 / 3, .001); near(C.rubFrom(27, 22, 21, 22), 16, .001);
});

test('production: orders plus extras, minus stock, and the plan fits together', async () => {
  const B = await import('../js/batch.js'), M = { a: { rec: 'land', g: 850, name: 'Land' }, b: { rec: 'rug', g: 800, name: 'Rug' }, c: { rec: 'emmer', g: 850, name: 'Emmer' } }, day = { date: '2027-01-02', events: [{ name: 'D', time: '10:30-15:30 · Bestillinger til 1/1 10:00' }], list: [{ ref: 'a', need: 14, orders: 10, make: 12 }, { ref: 'b', need: 6, orders: 6, make: 6 }] };
  const L = B.pieces(day, M, { a: 5, c: 4 }); assert.deepEqual(L.map(x => [x.ref, x.orders, x.desk, x.stock, x.extra, x.total]), [['a', 10, 4, 2, 5, 17], ['b', 6, 0, 0, 0, 6], ['c', 0, 0, 0, 4, 4]]);
  const b = B.batch(L, M, R, 'licoli', 'fresh'); near(b.kg, (17 * 850 + 6 * 800 + 4 * 850) / 1000, .01); near(b.sum.starter, b.items.reduce((s, x) => s + x.d.F * .2, 0), .1); assert.equal(b.pcs, 27);
  assert.equal(B.opens(day).getHours(), 10); assert.equal(B.opens({ date: '2027-01-02', events: [{ time: '18 30 19' }] }).getMinutes(), 30); assert.equal(B.opens({ date: '2027-01-02', events: [] }).getHours(), 10);
  const end = +B.opens(day) - 36e5, s = B.schedule(b.items, end, { t: 20, cold: true, cap: 12, peakH: 12 }); assert.equal(s.loads, 3); const cold = s.rows.filter(r => r.id === 'cold'); cold.forEach(r => assert.ok(r.h >= 14 - .01 && r.h <= 24.01, r.h)); assert.ok(s.feed < s.start); assert.ok(s.rows.every(r => r.at + r.h * 36e5 <= end + 6e5)); assert.equal(s.rows.at(-1).id, 'cool');
  assert.equal(B.batch(L.map(x => ({ ...x, done: true })), M, R, 'licoli', 'fresh').items.length, 0);
});
