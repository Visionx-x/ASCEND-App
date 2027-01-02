import { useState } from 'react';
import { supabase } from '../../cloud.js';
import { CATALOG, HeroArt } from '../../pages/items.jsx';
import { refreshCatalog } from '../../lib/catalog.js';
import { input, panel, useRows, when } from './useRows.js';

const blank = { title: '', detail: '', price: '', days: 3, image: null, unlock: '' };

async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 500 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = img.width * k;
  canvas.height = img.height * k;
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.8);
}

export default function ItemsTab({ notify }) {
  const [drops, reload] = useRows((db) => db.from('drops').select('id,title,price,ends_at').order('ends_at', { ascending: false }));
  const [form, setForm] = useState(blank);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const done = (error) => { notify(error ? 'NOT SAVED' : 'SAVED'); reload(); return !error; };
  const hero = CATALOG.Heroes.find((h) => h.id === form.unlock);
  const add = async () => {
    const { days, ...rest } = form;
    // A chosen character brings its own picture to the offer card
    if (hero) rest.image = hero.src || `${import.meta.env.BASE_URL}heroes/${hero.file}`;
    // No hero chosen: the offer picture becomes a new hero, sold only through this offer
    if (!rest.unlock) {
      const id = `offer-${Date.now()}`;
      const name = form.title.trim();
      const item = { id, name, rarity: 'Mythic', price: Math.round(Number(form.price)) || 0, src: form.image, color: '#f2b63d', move: '', effect: 'phoenix', anim: 'shine', every: 5, hidden: true };
      const { error: failed } = await supabase.from('catalog').insert({ kind: 'heroes', name, item });
      if (failed) return notify('USE A NEW NAME');
      await refreshCatalog();
      rest.unlock = `hero:${id}`;
    }
    const { error } = await supabase.from('drops').insert({ ...rest, title: form.title.trim(), price: Math.round(Number(form.price)) || 0, ends_at: new Date(Date.now() + Number(days) * 86400000).toISOString() });
    if (done(error)) setForm(blank);
  };
  return (
    <div className={panel}>
      <input aria-label="Name" placeholder="Offer name" value={form.title} onChange={set('title')} className={input} />
      <input aria-label="Description" placeholder="Short description" value={form.detail} onChange={set('detail')} className={input} />
      <input aria-label="Price" type="number" min="0" placeholder="Price in ₹" value={form.price} onChange={set('price')} className={input} />
      <label className="block text-xs text-slate-400">Character to sell
        <select value={form.unlock} onChange={set('unlock')} className={input}>
          <option value="">New character from my picture</option>
          {CATALOG.Heroes.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </label>
      <label className="block text-xs text-slate-400">Days on Home<input type="number" min="1" value={form.days} onChange={set('days')} className={input} /></label>
      {hero
        ? <HeroArt hero={hero} className="w-32 mx-auto" />
        : <input aria-label="Picture" type="file" accept="image/*" onChange={async (e) => { const file = e.target.files[0]; if (file) { const image = await shrink(file); setForm((f) => ({ ...f, image })); } }} className={input} />}
      <button onClick={add} disabled={!form.title.trim() || (!form.unlock && !form.image) || !(Number(form.days) > 0)} className="ui-go w-full py-2.5 rounded-xl text-xs font-bold disabled:opacity-40">Add offer</button>
      {drops.map((d) => (
        <div key={d.id} className="flex items-center gap-2 text-xs text-slate-300 border-t border-white/10 pt-2">
          <span className="flex-1">{d.title}, ₹{d.price}, {Date.parse(d.ends_at) > Date.now() ? `until ${when(d.ends_at)}` : 'ended'}</span>
          <button onClick={async () => window.confirm('Delete this offer?') && done((await supabase.from('drops').delete().eq('id', d.id)).error)} className="text-red-300">Delete</button>
        </div>
      ))}
    </div>
  );
}
