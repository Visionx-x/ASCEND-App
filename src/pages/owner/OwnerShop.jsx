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
    </div>
  );
}
