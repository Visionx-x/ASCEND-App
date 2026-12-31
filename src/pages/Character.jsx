import { useState } from 'react';
import Warrior, { FORMS } from '../components/Warrior.jsx';
import { TIERS, TITLES } from '../lib/constants.js';
import { ACHIEVEMENTS, levelOf } from '../lib/game.js';

const RARITY = {
  Emerald: 'border-emerald-accent/40 bg-emerald-accent/10',
  Purple: 'border-purple-deep/40 bg-purple-deep/10',
  Gold: 'border-gold/40 bg-gold/10',
  Silver: 'border-slate-400/35 bg-slate-500/10',
};
const heading = 'font-display text-xs font-bold tracking-[0.2em] uppercase text-slate-300 mb-3';

export default function Character({ state, onTitle }) {
  const level = levelOf(state);
  const current = Math.max(0, TIERS.filter((t) => level >= t.minLevel).length - 1);
  const [picked, setPicked] = useState(null); // null = my own form
  const index = picked ?? current;
  const tier = TIERS[index];
  const form = FORMS[index] ?? FORMS[FORMS.length - 1];
  const locked = level < tier.minLevel;
  const left = tier.minLevel - level;

  return (
    <div className="view-enter space-y-4">
      <section className="glass-card rounded-3xl p-1.5" style={{ borderColor: `${form.main}66`, boxShadow: `0 0 28px ${form.main}33` }}>
        <Warrior key={index} state={state} compact={false} previewLevel={index === current ? undefined : tier.minLevel} />
      </section>

      <section className="glass-card rounded-2xl p-4">
        <h3 className={heading}>Evolution Tiers · tap to preview</h3>
        <div className="grid grid-cols-3 gap-2">
          {TIERS.map((t, i) => {
            const got = level >= t.minLevel;
            const color = FORMS[i]?.main ?? t.color;
            return (
              <button key={t.tier} onClick={() => setPicked(i)} aria-pressed={i === index}
                className="rounded-xl p-2 text-center border bg-white/[0.03] active:scale-95 transition"
                style={{ borderColor: i === index ? color : 'rgba(255,255,255,.08)', boxShadow: i === index ? `0 0 14px ${color}66` : 'none' }}>
                <div className="font-display text-sm font-bold" style={{ color }}>{got ? '' : '🔒 '}{t.tier}</div>
                <div className="text-[10px] text-slate-200 truncate">{t.name}</div>
                <div className="text-[9px] text-slate-500">LVL {t.minLevel}+</div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3">
          <p className="text-xs text-slate-300">{form.power}</p>
          {locked ? (
            <>
              <div className="flex justify-between text-[11px] font-display tracking-wider mt-2 mb-1">
                <span style={{ color: form.main }}>{left} {left === 1 ? 'LEVEL' : 'LEVELS'} TO UNLOCK</span>
                <span className="text-slate-400">{level} / {tier.minLevel}</span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${(level / tier.minLevel) * 100}%`, background: form.main }} />
              </div>
            </>
          ) : (
            <p className="text-[11px] font-display tracking-wider mt-2" style={{ color: form.main }}>✓ {index === current ? 'YOUR FORM NOW' : 'UNLOCKED'}</p>
          )}
          {index !== current && (
            <button onClick={() => setPicked(null)} className="mt-2 text-[11px] text-slate-400 underline">Back to my character</button>
          )}
        </div>
      </section>

      <section className="glass-card rounded-2xl p-4">
        <h3 className={heading}>Equipped Title</h3>
        <div className="flex flex-wrap gap-2">
          {TITLES.map((t) => (
            <button key={t} onClick={() => onTitle(t)} className={`px-3 py-1.5 rounded-xl text-[10px] font-display tracking-wider border ${state.activeTitle === t ? 'bg-emerald-accent/20 text-emerald-glow border-emerald-glow/50' : 'bg-white/[0.03] text-slate-400 border-white/10'}`}>{t}</button>
          ))}
        </div>
      </section>
      <section className="glass-card rounded-2xl p-4">
        <h3 className={heading}>Achievements</h3>
        <div className="grid grid-cols-2 gap-2.5">
          {ACHIEVEMENTS.map((a) => {
            const got = state.unlocked.includes(a.id);
            return (
              <div key={a.id} className={`rounded-xl p-3 border ${RARITY[a.rarity]} ${got ? '' : 'opacity-50 grayscale'}`}>
                <div className="text-[9px] font-display tracking-widest uppercase text-slate-300">{got ? `✓ ${a.rarity}` : `${Math.min(a.value(state), a.goal)} / ${a.goal}`}</div>
                <div className="font-display text-xs font-bold text-white mt-0.5">{a.title}</div>
                <div className="text-[10px] text-slate-300 mt-1 leading-snug">{a.desc}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}