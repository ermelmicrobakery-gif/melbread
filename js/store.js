// Records live on the device first and go to the account when there is a connection. The newest change wins.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
export const KINDS = ['settings', 'recipe', 'note'];
const mem = {};
export const ls = {
  get: k => { try { const v = localStorage.getItem(k); return v === null ? (mem[k] ?? null) : v } catch { return mem[k] ?? null } },
  set: (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); return true } catch { return false } },
  del: k => { delete mem[k]; try { localStorage.removeItem(k) } catch { } }
};
export const sb = SUPABASE_URL && SUPABASE_KEY && globalThis.supabase ? globalThis.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
let user = null, maps, dirty, cursor, version = 1, timer, busy = false, again = false, listener = () => { };
export let status = 'local';
const reset = () => { maps = Object.fromEntries(KINDS.map(k => [k, new Map()])); dirty = {}; cursor = 0 }; reset();
const key = () => 'mb-data-' + user, set = s => { if (s !== status) { status = s; listener() } };
export const onChange = f => { listener = f };
export const isLocal = () => user === 'local';
export const pending = () => Object.keys(dirty).length;
export const get = (k, id) => maps[k].get(id);
export const all = k => [...maps[k].values()];
const persist = () => { if (user) set(ls.set(key(), JSON.stringify({ cursor, dirty: Object.keys(dirty), rows: KINDS.map(k => [k, all(k)]) })) ? status === 'full' ? 'local' : status : 'full') };
const touch = (k, id) => { if (user !== 'local') dirty[k + '|' + id] = version++; persist(); if (sb && user !== 'local') { set('saving'); clearTimeout(timer); timer = setTimeout(sync, 900) } };
export const put = (k, id, data) => { maps[k].set(id, { ...data, id }); touch(k, id) };
export const patch = (k, id, d) => put(k, id, { ...maps[k].get(id), ...d });
export const del = (k, id) => { if (maps[k].delete(id)) touch(k, id) };
export function open(u) {
  user = u; reset(); try { const c = JSON.parse(ls.get(key()) || 'null'); if (c) { cursor = c.cursor || 0; c.dirty.forEach(d => { dirty[d] = version++ }); c.rows.forEach(([k, R]) => R.forEach(r => maps[k]?.set(r.id, r))) } } catch { reset() }
  status = u === 'local' ? 'local' : 'saving';
}
export const forget = () => { clearTimeout(timer); if (user && user !== 'local') ls.del(key()); user = null; reset() };
export async function sync() {
  if (!sb || !user || user === 'local') return; if (busy) { again = true; return } busy = true; const me = user;
  try {
    for (; ;) {
      const batch = Object.entries(dirty).slice(0, 100); if (!batch.length) break;
      const rows = batch.map(([d]) => { const i = d.indexOf('|'), k = d.slice(0, i), id = d.slice(i + 1), v = maps[k].get(id); return { user_id: me, kind: k, id, data: v || {}, deleted: !v } });
      const { error } = await sb.from('records').upsert(rows, { onConflict: 'user_id,kind,id' }); if (error) throw error; if (user !== me) return; batch.forEach(([d, v]) => { if (dirty[d] === v) delete dirty[d] });
    }
    for (let from = Math.max(0, cursor - 200); ;) {
      const { data, error } = await sb.from('records').select('kind,id,data,deleted,rev').gt('rev', from).order('rev').limit(500); if (error) throw error; if (user !== me) return;
      data.forEach(r => { from = Number(r.rev); if (!maps[r.kind] || dirty[r.kind + '|' + r.id]) return; r.deleted ? maps[r.kind].delete(r.id) : maps[r.kind].set(r.id, { ...r.data, id: r.id }) }); cursor = Math.max(cursor, from); if (data.length < 500) break;
    }
    status = pending() ? 'saving' : 'ok'; persist(); listener();
  } catch { if (user === me) set(navigator.onLine === false ? 'offline' : 'error') } finally { busy = false; if (again) { again = false; sync() } }
}
if (sb) { addEventListener('online', sync); setInterval(() => { if (!document.hidden) sync() }, 60000) }
export const backup = () => JSON.stringify({ app: 'melbread', v: 1, rows: KINDS.map(k => [k, all(k)]) });
export function restore(B) { if (B?.app !== 'melbread' || !Array.isArray(B.rows)) throw new Error('format'); let c = 0; B.rows.forEach(([k, R]) => { if (maps[k]) R.forEach(r => { if (r?.id) { put(k, String(r.id).slice(0, 120), r); c++ } }) }); return c }
