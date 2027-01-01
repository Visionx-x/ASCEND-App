import { useState } from 'react';
import custom from '../../data/custom.json';

const EFFECTS = [['ninja', 'Arrows'], ['frost', 'Ice spikes'], ['samurai', 'Lasers'], ['dragon', 'Spears'], ['reaper', 'Clock rings'], ['phoenix', 'Meteors']];
const input = 'w-full mt-1 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white';
const empty = { name: '', rarity: 'Rare', price: 500, color: '#3896ff', move: '', effect: 'ninja' };

export default function Owner({ state, onPatch, onBack, notify }) {
  const [kind, setKind] = useState('heroes');
  const [form, setForm] = useState(empty);
  const [image, setImage] = useState(null);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const send = async (body) => {
    const res = await fetch('/__owner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    notify(res.ok ? 'SAVED' : (await res.text()) || 'NOT SAVED');
  };
  const pick = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };
  const save = () => {
    if (!form.name.trim() || (kind === 'heroes' && !image)) return notify('ADD A NAME AND PICTURE');
    send({ action: 'add', kind, item: { ...form, name: form.name.trim(), price: Number(form.price) || 0 }, image });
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
          <button key={id} onClick={() => setKind(id)} className={`flex-1 py-2 rounded-xl text-sm font-bold ${kind === id ? 'ui-go' : 'ui-panel text-slate-300'}`}>{label}</button>
        ))}
      </div>
      <section className="ui-panel rounded-3xl p-4 space-y-3 text-xs text-slate-300">
        <label className="block">Name<input value={form.name} maxLength={24} onChange={set('name')} className={input} /></label>
        <label className="block">Rarity<select value={form.rarity} onChange={set('rarity')} className={input}>{['Rare', 'Epic', 'Legendary', 'Mythic'].map((r) => <option key={r}>{r}</option>)}</select></label>
        <label className="block">Price in coins<input type="number" min="0" value={form.price} onChange={set('price')} className={input} /></label>
        {kind === 'heroes' && (<>
          <label className="block">Picture (transparent PNG is best)<input type="file" accept="image/png,image/webp,image/jpeg" onChange={(e) => pick(e.target.files[0])} className={input} /></label>
          {image && <img src={image} alt="Preview" className="h-40 mx-auto object-contain" />}
          <label className="block">Move name<input value={form.move} maxLength={24} onChange={set('move')} className={input} /></label>
          <label className="block">Move effect<select value={form.effect} onChange={set('effect')} className={input}>{EFFECTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
          <label className="block">Colour<input type="color" value={form.color} onChange={set('color')} className="block mt-1 h-10 w-full" /></label>
        </>)}
        <button onClick={save} className="ui-go w-full py-3 rounded-2xl font-display font-bold">Save</button>
      </section>
      {custom[kind].map((item) => (
        <div key={item.name} className="ui-panel rounded-2xl p-3 flex justify-between text-sm text-white">
          {item.name}
          <button onClick={() => window.confirm(`Delete ${item.name}?`) && send({ action: 'delete', kind, item })} className="text-red-300 text-xs">Delete</button>
        </div>
      ))}
    </div>
  );
}