import { useState } from 'react';
import { ALL_DAYS, ATTR_META, DIFF_STYLES, SLOTS } from '../lib/constants.js';

const field = 'w-full px-3.5 py-2.5 rounded-xl bg-[#111519] border border-white/10 text-sm text-white select-text focus:outline-none focus:border-emerald-accent/60';
const label = 'text-[11px] font-display tracking-widest uppercase text-slate-400 block mb-1';
const BLANK = { title: '', xp: 30, difficulty: 'Medium', attribute: 'STRENGTH', slot: 'Morning', minutes: 0, days: ALL_DAYS };

export default function MissionModal({ mission, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(mission || BLANK);
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: field });
  const flip = (d) => setForm({ ...form, days: form.days.includes(d) ? form.days.filter((x) => x !== d) : [...form.days, d] });
  const clamp = (v, lo, hi, fallback) => Math.max(lo, Math.min(hi, Number.isNaN(parseInt(v, 10)) ? fallback : parseInt(v, 10)));

  const submit = (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (!title || !form.days.length) return;
    onSave({ ...form, title, xp: clamp(form.xp, 5, 500, 25), minutes: clamp(form.minutes, 0, 240, 0) });
  };

  return (
    <div className="absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="app-scroll max-h-full w-full glass-card rounded-t-3xl p-5 pb-8 space-y-3 view-enter">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold tracking-wider text-white">{mission ? 'EDIT MISSION' : 'NEW MISSION'}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-lg bg-white/5 text-slate-400">✕</button>
        </div>
        <label className="block"><span className={label}>Title</span><input required placeholder="e.g., Evening 5K Run" {...bind('title')} /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className={label}>XP Reward</span><input type="number" min="5" max="500" required {...bind('xp')} /></label>
          <label className="block"><span className={label}>Timer (minutes)</span><input type="number" min="0" max="240" {...bind('minutes')} /></label>
          <label className="block"><span className={label}>Difficulty</span><select {...bind('difficulty')}>{Object.keys(DIFF_STYLES).map((d) => <option key={d}>{d}</option>)}</select></label>
          <label className="block"><span className={label}>Time of day</span><select {...bind('slot')}>{SLOTS.map((d) => <option key={d}>{d}</option>)}</select></label>
        </div>
        <label className="block"><span className={label}>Attribute</span>
          <select {...bind('attribute')}>{Object.entries(ATTR_META).map(([k, v]) => <option key={k} value={k}>{k} (+{v.short})</option>)}</select>
        </label>
        <div>
          <span className={label}>Repeat on</span>
          <div className="flex justify-between">
            {ALL_DAYS.map((d) => (
              <button type="button" key={d} aria-pressed={form.days.includes(d)} onClick={() => flip(d)} className={`w-9 h-9 rounded-lg text-xs font-bold border ${form.days.includes(d) ? 'bg-emerald-glow text-[#06120D] border-emerald-glow' : 'border-white/10 text-slate-400'}`}>{'SMTWTFS'[d]}</button>
            ))}
          </div>
          {!form.days.length && <p className="text-[11px] text-red-300 mt-1">Pick at least one day.</p>}
        </div>
        <button type="submit" className="w-full py-3 rounded-xl font-display font-bold tracking-widest text-sm bg-gradient-to-r from-emerald-accent to-emerald-glow text-[#06120D]">{mission ? 'SAVE MISSION' : 'CREATE MISSION'}</button>
        {mission && <button type="button" onClick={() => onDelete(mission.id)} className="w-full py-2 text-xs text-red-300 font-display tracking-widest">DELETE MISSION</button>}
      </form>
    </div>
  );
}
