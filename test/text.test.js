import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs'; globalThis.document = { documentElement: {} };
const { TIPS, search } = await import('../js/tips.js'), { WHY } = await import('../js/why.js'), S = await import('../js/steps.js'), { RECIPES, LIM } = await import('../js/recipes.js'), I = await import('../js/i18n.js');
const ids = new Set(WHY.map(w => w.id)), full = (o, at) => { if (o && typeof o === 'object') { if ('it' in o) ['it', 'nb', 'en'].forEach(l => assert.ok(typeof o[l] === 'string' && o[l], at + ' ' + l)); else Object.entries(o).forEach(([k, v]) => full(v, at + '.' + k)) } };
test('every text exists in three languages', () => { full(TIPS, 'tips'); full(WHY, 'why'); full({ a: S.NAMES, b: S.ING, c: S.BAKE, d: S.MOVE, e: S.STARTER }, 'steps') });
test('every step has a reason, a sign and at least one tip', () => { RECIPES.forEach(r => [true, false].forEach(cold => S.steps(r, { t: 21, cold, peakH: 12 }).forEach(s => { full(s, r.id + s.id); assert.ok(s.h > 0); assert.ok(s.w.length && s.w.every(w => ids.has(w)), s.id); assert.ok(TIPS.some(x => x.at.includes(s.id)), 'no tip for ' + s.id) }))) });
test('tips point to a reason', () => TIPS.forEach(x => assert.ok(ids.has(x.w), x.id)));
test('free questions find the right answer', () => {
  const top = (l, q, s) => { I.setLang(l); const r = search(q, s)[0]; return r && I.t(r.q) };
  assert.match(top('it', 'il mio impasto è troppo appiccicoso, cosa faccio?', 'mix'), /molle/); assert.match(top('it', 'non cresce da ore', 'bulk'), /Non cresce/); assert.match(top('nb', 'deigen er veldig klissete', 'mix'), /klistrer/); assert.match(top('en', 'my starter smells sour', 'feed'), /vinegar/); assert.match(top('it', 'devo uscire, lo metto in frigo?', 'bulk'), /uscire/);
  assert.equal(search('xyz qwerty', 'mix').length, 0); I.setLang('it');
});
test('app texts are complete', () => { const s = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'); for (const m of s.matchAll(/\bX\(('(?:[^'\\]|\\.)*')(,\s*'(?:[^'\\]|\\.)*')*\)/g)) assert.equal((m[0].match(/'(?:[^'\\]|\\.)*'/g) || []).length, 3, m[0]) });
test('privacy says the same things in every language', async () => { const { TEXT } = await import('../js/privacy.js'); const shape = x => x[3].map(([h, b]) => Array.isArray(b) ? b.length : 1); ['nb', 'en'].forEach(l => assert.deepEqual(shape(TEXT[l]), shape(TEXT.it))); });
test('recipes from scratch have complete steps for their shape', async () => {
  const { preset } = await import('../js/recipes.js'), C = await import('../js/core.js'); full({ a: S.MAKE, b: S.SHAPE, c: S.FNOTE }, 'make');
  for (const lift of ['madre', 'biga', 'yeast']) for (const shape of ['loaf', 'tray', 'flat']) for (const f of C.FLOURS) for (const cold of [true, false]) {
    const L = S.steps(preset(lift, shape, f), { t: 20, cold, peakH: 12 }), id = L.map(x => x.id).join(' '); L.forEach(x => full(x, x.id));
    assert.match(id, /mix bulk shape (rest cold|proof) bake cool$/, lift + shape + f + ' ' + id); assert.equal(id.startsWith('feed'), lift === 'madre'); assert.equal(id.startsWith('biga'), lift === 'biga'); if (shape !== 'loaf') assert.ok(!id.includes('cold'));
  }
});
test('version numbers match', () => { const v = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8').match(/'mb-(\d+)'/)[1]; assert.match(fs.readFileSync(new URL('../js/version.js', import.meta.url), 'utf8'), new RegExp('VERSION = ' + v + ';')) });
test('update page and offline list name every app file', () => { const js = fs.readdirSync(new URL('../js/', import.meta.url)).filter(f => f !== 'book.js'), up = fs.readFileSync(new URL('../aggiorna.html', import.meta.url), 'utf8'), sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8'); js.forEach(f => { assert.ok(up.includes('js/' + f), f); assert.ok(sw.includes(`'${f.replace('.js', '')}'`), f) }) });
