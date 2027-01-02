/* Heroes and titles saved online by the owner, added on top of the built-in ones */
import { supabase } from '../cloud.js';

const KEY = 'ascend_catalog';
let lists = null;
let base = null;

const shape = {
  heroes: (h) => ({ ...h, id: `hero:${h.id}`, key: 'skin', value: h.id }),
  titles: (t) => ({ ...t, id: `title:${t.name}`, key: 'activeTitle', value: t.name }),
};

function apply(rows) {
  for (const [kind, name] of [['heroes', 'Heroes'], ['titles', 'Titles']]) {
    const merged = new Map(base[name].map((i) => [i.id, i]));
    rows.filter((r) => r.kind === kind).forEach((r) => { const i = shape[kind](r.item); merged.set(i.id, i); });
    lists[name].splice(0, lists[name].length, ...merged.values());
  }
}

export async function refreshCatalog() {
  const { data, error } = await supabase.from('catalog').select('*');
  if (error) return console.error(error);
  apply(data);
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full */ }
}

export function startCatalog(catalog) {
  lists = catalog;
  base = { Heroes: [...catalog.Heroes], Titles: [...catalog.Titles] };
  try { apply(JSON.parse(localStorage.getItem(KEY)) || []); } catch { /* bad cache */ }
  refreshCatalog();
  document.addEventListener('visibilitychange', refreshCatalog);
}
