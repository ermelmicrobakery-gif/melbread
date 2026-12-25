import { shapeOf, isRye, isDelicate } from './core.js';
// The open skeletons. Percentages on the flour; `mad` is liquid starter. `lim` says how far each one can move.
export const RECIPES = [
  { id: 'land', kind: 'madre', mix: { hv: 85, em: 15 }, water: 65, extra: 15, mad: 20, salt: 2, oil: 0, honey: 0, yeast: 0, inc: 0, pcs: 2, g: 850 },
  { id: 'emmer', kind: 'madre', mix: { sp: 70, em: 30 }, water: 65, extra: 10, mad: 20, salt: 2, oil: 0, honey: 0, yeast: 0, inc: 4, pcs: 2, g: 750 },
  { id: 'rug', kind: 'madre', mix: { ru: 60, hv: 40 }, water: 65, extra: 5, mad: 20, salt: 2, oil: 0, honey: 2, yeast: 1, inc: 0, pcs: 2, g: 750 },
  { id: 'barese', kind: 'biga', mix: { hv: 80, em: 20 }, water: 73, extra: 0, biga: 70, mad: 0, salt: 2, oil: 2, honey: 0, yeast: 0, inc: 0, pcs: 10, g: 200, tray: true },
  { id: 'pinsa', kind: 'biga', mix: { hv: 80, em: 20 }, water: 73, extra: 0, biga: 70, mad: 0, salt: 2, oil: 2, honey: 0, yeast: 0, inc: 0, pcs: 4, g: 200 }
];
export const LIM = { water: [50, 90, 1], extra: [0, 20, 1], mad: [0, 40, 1], biga: [20, 100, 5], salt: [1.5, 2.5, .1], oil: [0, 10, .5], honey: [0, 6, .5], yeast: [0, 4, .1], inc: [0, 25, 1] };

// Starting values for a recipe made from nothing. lift: madre | biga | yeast. shape: loaf | tray | flat.
const MIX = { hv: { hv: 100 }, hi: { hv: 50, hi: 50 }, em: { hv: 70, em: 30 }, sp: { sp: 70, em: 30 }, ru: { ru: 60, hv: 40 }, sv: { sv: 60, hv: 40 }, du: { hv: 50, du: 50 }, by: { hv: 80, by: 20 }, ha: { hv: 85, ha: 15 } };
export function preset(lift, shape, main) {
  const biga = lift === 'biga', r = { kind: biga ? 'biga' : 'madre', shape, mix: { ...MIX[main] }, water: biga ? 73 : 65, extra: 0, mad: lift === 'madre' ? 20 : 0, salt: 2, oil: shape === 'loaf' ? 0 : 2, honey: 0, yeast: lift === 'yeast' ? 1.5 : 0, inc: 0, biga: 70, pcs: shape === 'loaf' ? 2 : 4, g: shape === 'loaf' ? 850 : 200 };
  if (!biga) r.extra = Math.min(15, ref(r).extra[1]); return { ...r, base: nearest(r) };
}
// The closest base recipe: it lends its drawing and the Er Mel numbers to compare with.
export const nearest = r => ({ tray: 'barese', flat: 'pinsa' })[shapeOf(r)] || (isRye(r) ? 'rug' : isDelicate(r) ? 'emmer' : 'land');
// Reference ranges, in percent on the flour. Advice, not limits.
export function ref(r) {
  const biga = r.kind === 'biga', rye = isRye(r), soft = isDelicate(r), loaf = shapeOf(r) === 'loaf';
  return { water: biga ? [70, 75] : [65, 70], extra: biga ? [0, 5] : rye ? [0, 5] : soft ? [0, 10] : [5, 15], mad: r.yeast && !r.mad ? [0, 0] : [15, 30], biga: [50, 80], salt: [1.8, 2.2], oil: loaf ? [0, 3] : [2, 5], honey: [0, 3], yeast: r.mad ? [0, 1] : [.5, 3], inc: [0, 20] };
}
export const FREF = { hv: [0, 100], hi: [0, 50], em: [15, 30], sp: [0, 70], ru: [10, 60], sv: [10, 60], du: [0, 50], by: [0, 20], ha: [0, 15] };
