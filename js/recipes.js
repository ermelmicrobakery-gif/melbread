// The open skeletons. Percentages on the flour; `mad` is liquid starter. `lim` says how far each one can move.
export const RECIPES = [
  { id: 'land', kind: 'madre', mix: { hv: 85, em: 15 }, water: 65, extra: 15, mad: 20, salt: 2, oil: 0, honey: 0, yeast: 0, inc: 0, pcs: 2, g: 850 },
  { id: 'emmer', kind: 'madre', mix: { sp: 70, em: 30 }, water: 65, extra: 10, mad: 20, salt: 2, oil: 0, honey: 0, yeast: 0, inc: 4, pcs: 2, g: 750 },
  { id: 'rug', kind: 'madre', mix: { ru: 60, hv: 40 }, water: 65, extra: 5, mad: 20, salt: 2, oil: 0, honey: 2, yeast: 1, inc: 0, pcs: 2, g: 750 },
  { id: 'barese', kind: 'biga', mix: { hv: 80, em: 20 }, water: 73, extra: 0, biga: 70, mad: 0, salt: 2, oil: 2, honey: 0, yeast: 0, inc: 0, pcs: 10, g: 200, tray: true },
  { id: 'pinsa', kind: 'biga', mix: { hv: 80, em: 20 }, water: 73, extra: 0, biga: 70, mad: 0, salt: 2, oil: 2, honey: 0, yeast: 0, inc: 0, pcs: 4, g: 200 }
];
export const LIM = { water: [50, 90, 1], extra: [0, 20, 1], mad: [5, 40, 1], biga: [20, 100, 5], salt: [1.5, 2.5, .1], oil: [0, 10, .5], honey: [0, 6, .5], yeast: [0, 2, .1], inc: [0, 25, 1] };
export const FLOURS = ['hv', 'em', 'sp', 'ru'];
