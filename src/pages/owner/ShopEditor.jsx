import { useState } from 'react';
import { supabase } from '../../cloud.js';
import { refreshCatalog } from '../../lib/catalog.js';
import { CATALOG, HeroArt } from '../items.jsx';

const input = 'w-full mt-1 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white';
const empty = { name: '', rarity: 'Rare', price: 500, color: '#3896ff', move: '', effect: 'ninja', fit: 'contain', zoom: 1, posY: 50, anim: '', every: 5, hidden: false, theme: false, themeColor: '#2e7d32' };
const EFFECTS = [['ninja', 'Arrows'], ['frost', 'Ice spikes'], ['samurai', 'Lasers'], ['dragon', 'Spears'], ['reaper', 'Clock rings'], ['phoenix', 'Meteors']];
const ANIMS = [['', 'None'], ['flip', 'Flip'], ['pulse', 'Zoom pulse'], ['shine', 'Shine'], ['shake', 'Shake']];

async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 600 / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = img.width * k;
  canvas.height = img.height * k;
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.85);
}

export default function ShopEditor({ notify }) {
  const [kind, setKind] = useState('heroes');
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [, redraw] = useState(0);
  const heroes = kind === 'heroes';
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const reset = () => { setForm(empty); setEditing(null); };

  const done = async (error) => {
    notify(error ? 'NOT SAVED' : 'SAVED');
    if (error) return;
    await refreshCatalog();
    reset();
    redraw((n) => n + 1);
  };
  const save = async () => {
    const name = form.name.trim();
    if (!name || (heroes && !form.src && !form.file)) return notify('ADD A NAME AND PICTURE');
    if (CATALOG[heroes ? 'Heroes' : 'Titles'].some((i) => i.name === name && i.name !== editing?.name)) return notify('THAT NAME IS TAKEN');
    const { key, value, id, ...rest } = form;
    const item = { ...rest, name, price: Number(form.price) || 0, zoom: Number(form.zoom), posY: Number(form.posY) };
    if (heroes) item.id = editing ? editing.value : `hero-${Date.now()}`;
    const { error } = await supabase.from('catalog').upsert({ kind, name, item });
    if (!error && editing && editing.name !== name) await supabase.from('catalog').delete().eq('kind', kind).eq('name', editing.name);
    done(error);
  };
  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    const { data, error } = await supabase.from('catalog').delete().eq('kind', kind).eq('name', item.name).select();
    if (!error && !data.length) return notify('BUILT IN: EDIT AND HIDE IT');
    done(error);
  };
  const select = (label, key, options) => (
    <label className="block">{label}<select value={form[key]} onChange={set(key)} className={input}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {[['heroes', 'Heroes'], ['titles', 'Titles']].map(([id, label]) => (
          <button key={id} onClick={() => { setKind(id); reset(); }} className={`flex-1 py-2 rounded-xl text-sm font-bold ${kind === id ? 'ui-go' : 'ui-panel text-slate-300'}`}>{label}</button>
        ))}
      </div>
      <section className="ui-panel rounded-3xl p-4 space-y-3 text-xs text-slate-300">
        <h3 className="font-display text-base font-bold text-white">{editing ? `Editing ${editing.name}` : 'Add new'}</h3>
        <label className="block">Name<input maxLength={24} value={form.name} onChange={set('name')} className={input} /></label>
        {select('Rarity', 'rarity', ['Rare', 'Epic', 'Legendary', 'Mythic'].map((r) => [r, r]))}
        <label className="block">Price in coins<input type="number" min="0" value={form.price} onChange={set('price')} className={input} /></label>
        {heroes && (<>
          <label className="block">Picture<input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files[0]; if (file) { const src = await shrink(file); setForm((f) => ({ ...f, src })); } }} className={input} /></label>
          {(form.src || form.file) && <HeroArt hero={form} className="w-40 mx-auto" />}
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.fit === 'cover'} onChange={(e) => setForm({ ...form, fit: e.target.checked ? 'cover' : 'contain' })} />Fill the whole card</label>
          <label className="block">Zoom<input type="range" min="1" max="2.5" step="0.1" value={form.zoom} onChange={set('zoom')} className="w-full" /></label>
          <label className="block">Move picture up or down<input type="range" min="0" max="100" value={form.posY} onChange={set('posY')} className="w-full" /></label>
          {select('Animation', 'anim', ANIMS)}
          <label className="block">Move name<input maxLength={24} value={form.move} onChange={set('move')} className={input} /></label>
          {select('Move effect', 'effect', EFFECTS)}
          <label className="block">Colour<input type="color" value={form.color} onChange={set('color')} className="block w-full h-10" /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.theme} onChange={set('theme')} />Colour the whole app when equipped</label>
          {form.theme && <label className="block">App colour<input type="color" value={form.themeColor} onChange={set('themeColor')} className="block w-full h-10" /></label>}
        </>)}
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.hidden} onChange={set('hidden')} />Hide from the Shop</label>
        <button onClick={save} className="ui-go w-full py-3 rounded-2xl font-display font-bold">Save</button>
        {editing && <button onClick={reset} className="w-full py-2 underline">Cancel</button>}
      </section>
      {CATALOG[heroes ? 'Heroes' : 'Titles'].map((item) => (
        <div key={item.id} className="ui-panel rounded-2xl p-3 flex items-center gap-2 text-white">
          <span className="flex-1 min-w-0 truncate text-sm">{item.name}{item.hidden ? ' (hidden)' : ''}<span className="block text-[10px] text-slate-400">{item.rarity}, {item.price} coins</span></span>
          <button onClick={() => { setForm({ ...empty, ...item }); setEditing(item); document.querySelector('.app-scroll')?.scrollTo({ top: 0 }); }} className="ui-go px-3 py-1.5 rounded-lg text-xs font-bold">Edit</button>
          <button onClick={() => remove(item)} className="text-xs text-red-300">Delete</button>
        </div>
      ))}
    </div>
  );
}
