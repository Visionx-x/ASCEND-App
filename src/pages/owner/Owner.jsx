import { useState } from 'react';
import { HeroArt } from '../items.jsx';
import custom from '../../data/custom.json';

const EFFECTS = [['ninja', 'Arrows'], ['frost', 'Ice spikes'], ['samurai', 'Lasers'], ['dragon', 'Spears'], ['reaper', 'Clock rings'], ['phoenix', 'Meteors']];
const input = 'w-full mt-1 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white';
const empty = { name: '', rarity: 'Rare', price: 500, limit: 0, theme: false, themeColor: '#2e7d32', fit: 'contain', zoom: 1, posY: 50, anim: 'none', every: 5, color: '#3896ff', move: '', effect: 'ninja' };

export default function Owner({ state, onPatch, onBack, notify }) {
  const [kind, setKind] = useState('heroes');
  const [form, setForm] = useState(empty);
  const [image, setImage] = useState(null);
  const [editing, setEditing] = useState(null); // name of the item being edited
  const [search, setSearch] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const send = async (body) => {
    // Saving heroes and titles writes files, which only works on the PC
    if (!import.meta.env.DEV) { notify('ADD OR EDIT ON PC: npm run dev'); return false; }
    const res = await fetch('/__owner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    notify(res.ok ? 'SAVED' : (await res.text()) || 'NOT SAVED');
    return res.ok;
  };
  const pick = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };
  const reset = () => { setForm(empty); setImage(null); setEditing(null); };
  const edit = (item) => {
    setForm({ ...empty, ...item, anim: item.anim || 'none' });
    setImage(null);
    setEditing(item.name);
  };
  const save = async () => {
    if (!form.name.trim() || (kind === 'heroes' && !image && !editing)) return notify('ADD A NAME AND PICTURE');
    const item = { ...form, name: form.name.trim(), price: Number(form.price) || 0, limit: Number(form.limit) || 0, zoom: Number(form.zoom), posY: Number(form.posY), every: Number(form.every), anim: form.anim === 'none' ? '' : form.anim };
    if (await send({ action: editing ? 'edit' : 'add', kind, item, original: editing, image })) reset();
  };

  return (
    <div className="ui-app view-enter space-y-3">
      <button onClick={onBack} className="ui-panel rounded-full px-4 py-2 text-xs text-slate-200">‹ Back</button>
      <h2 className="font-display text-2xl font-bold text-white">Owner</h2>
      <section className="ui-panel rounded-3xl p-4 space-y-2">
        <h3 className="font-display font-bold text-white">Testing tools</h3>
        <p className="text-xs text-slate-400">Coins: {state.coins || 0} · XP: {state.totalXP}</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            ['999,999 coins', { coins: 999999 }],
            ['+5,000 XP', { totalXP: state.totalXP + 5000 }],
            ['Reopen chest', { chestDay: null }],
            ['Empty shields', { shields: 0 }],
            ['Reset purchases', { owned: [], skin: null, frame: null }],
            ['Zero coins', { coins: 0 }],
          ].map(([label, change]) => (
            <button key={label} onClick={() => { onPatch(change); notify('DONE'); }} className="ui-go py-2.5 rounded-xl text-xs font-bold">{label}</button>
          ))}
        </div>
      </section>
      <div className="flex gap-2">
        {[['heroes', 'Hero'], ['titles', 'Title']].map(([id, label]) => (
          <button key={id} onClick={() => { setKind(id); reset(); }} className={`flex-1 py-2 rounded-xl text-sm font-bold ${kind === id ? 'ui-go' : 'ui-panel text-slate-300'}`}>{label}</button>
        ))}
      </div>
      <section className="ui-panel rounded-3xl p-4 space-y-3 text-xs text-slate-300">
        <h3 className="font-display text-base font-bold text-white">{editing ? `Editing ${editing}` : 'Add new'}</h3>
        <label className="block">Name<input value={form.name} maxLength={24} onChange={set('name')} className={input} /></label>
        <label className="block">Rarity<select value={form.rarity} onChange={set('rarity')} className={input}>{['Rare', 'Epic', 'Legendary', 'Mythic'].map((r) => <option key={r}>{r}</option>)}</select></label>
        <label className="block">Price in coins<input type="number" min="0" value={form.price} onChange={set('price')} className={input} /></label>
        <label className="block">Limited copies (0 means no limit)<input type="number" min="0" value={form.limit} onChange={set('limit')} className={input} /></label>
        {kind === 'heroes' && (<>
          <label className="block">Picture (transparent PNG is best)<input type="file" accept="image/png,image/webp,image/jpeg" onChange={(e) => pick(e.target.files[0])} className={input} /></label>
          {(image || (editing && form.file)) && (<>
            <HeroArt hero={{ ...form, src: image, anim: form.anim === 'none' ? '' : form.anim }} className="w-48 h-64 mx-auto" />
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.fit === 'cover'} onChange={(e) => setForm({ ...form, fit: e.target.checked ? 'cover' : 'contain' })} />Fill the whole card (edges may be cut)</label>
            <label className="block">Zoom {form.zoom}x<input type="range" min="1" max="2.5" step="0.1" value={form.zoom} onChange={set('zoom')} className="w-full" /></label>
            <label className="block">Move picture up or down<input type="range" min="0" max="100" value={form.posY} onChange={set('posY')} className="w-full" /></label>
            <label className="block">Animation<select value={form.anim} onChange={set('anim')} className={input}>{[['none', 'None'], ['flip', 'Flip'], ['pulse', 'Zoom pulse'], ['shine', 'Shine'], ['shake', 'Shake']].map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
            <label className="block">Repeat every {form.every} seconds<input type="range" min="3" max="10" value={form.every} onChange={set('every')} className="w-full" /></label>
          </>)}
          <label className="block">Move name<input value={form.move} maxLength={24} onChange={set('move')} className={input} /></label>
          <label className="block">Move effect<select value={form.effect} onChange={set('effect')} className={input}>{EFFECTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
          <label className="block">Colour<input type="color" value={form.color} onChange={set('color')} className="block mt-1 h-10 w-full" /></label>
        </>)}
        {kind === 'heroes' && (<>
          <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.theme} onChange={(e) => setForm({ ...form, theme: e.target.checked })} />Colour the whole app when equipped</label>
          {form.theme && (
            <label className="block">App colour<input type="color" value={form.themeColor} onChange={set('themeColor')} className="block mt-1 h-10 w-full" /></label>
          )}
        </>)}
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.hidden} onChange={(e) => setForm({ ...form, hidden: e.target.checked })} />Hide from the Shop (owners keep it)</label>
        <button onClick={save} className="ui-go w-full py-3 rounded-2xl font-display font-bold">{editing ? 'Save changes' : 'Save'}</button>
        {editing && <button onClick={reset} className="w-full py-2 text-slate-300 underline">Cancel</button>}
      </section>
      <input aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search your ${kind}`} className={input} />
      {!custom[kind].length && <p className="text-center text-xs text-slate-400">Nothing added yet.</p>}
      {custom[kind].filter((item) => item.name.toLowerCase().includes(search.toLowerCase())).map((item) => (
        <div key={item.name} className="ui-panel rounded-2xl p-3 flex items-center gap-2 text-white">
          {item.file && <img src={`${import.meta.env.BASE_URL}heroes/${item.file}`} alt="" className="w-10 h-10 object-contain" />}
          <div className="flex-1 min-w-0">
            <div className="text-sm truncate">{item.name}{item.hidden ? ' (hidden)' : ''}</div>
            <div className="text-[10px] text-slate-400">{item.rarity} · {item.price} coins · {item.limit ? `limit ${item.limit}` : 'no limit'}</div>
          </div>
          <button onClick={() => { edit(item); document.querySelector('.app-scroll')?.scrollTo({ top: 0, behavior: 'smooth' }); }} className="ui-go px-3 py-1.5 rounded-lg text-xs font-bold">Edit</button>
          <button onClick={() => window.confirm(`Delete ${item.name}?`) && send({ action: 'delete', kind, item })} className="text-red-300 text-xs">Delete</button>
        </div>
      ))}
    </div>
  );
}