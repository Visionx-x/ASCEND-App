import { useState } from 'react';
import Warrior from '../components/Warrior.jsx';
import { ACHIEVEMENTS, levelOf, streakOf } from '../lib/game.js';
import { TIERS } from '../lib/constants.js';
import { canRemind } from '../lib/reminders.js';
import { migrate } from '../lib/storage.js';

/* One emoji per evolution tier. Reach the tier to unlock it. */
const EMOJIS = ['🎧', '⚔️', '⚡', '👑', '🔨', '🛡️'];
const accent = 'rgb(var(--accent, 0 255 156))';
const tint = (a) => `rgb(var(--accent, 0 255 156) / ${a})`;

const CSS = `
.pf-shine{animation:pfShine 4.5s ease-in-out infinite}
.pf-pulse{animation:pfPulse 2.4s ease-in-out infinite}
@keyframes pfShine{0%,55%{transform:translateX(-160%) skewX(-18deg)}100%{transform:translateX(460%) skewX(-18deg)}}
@keyframes pfPulse{50%{box-shadow:0 0 26px rgb(var(--accent, 0 255 156) / .8)}}
.reduced-motion .pf-shine,.reduced-motion .pf-pulse{animation:none}
.reduced-motion .pf-shine{display:none}
`;

const heading = 'font-display text-xs font-bold tracking-[0.2em] uppercase text-slate-300';
const input = 'w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white select-text';
const button = 'flex-1 py-2.5 rounded-xl border border-emerald-accent/35 bg-emerald-accent/10 text-emerald-glow font-display text-xs font-bold tracking-widest uppercase active:scale-95 transition';

export default function Profile({ state, onReset, onPatch, onReminder, onRestore, notify }) {
  const [backup, setBackup] = useState('');
  const [open, setOpen] = useState(false);

  const level = levelOf(state);
  const streak = streakOf(state);
  const index = Math.max(0, TIERS.filter((t) => level >= t.minLevel).length - 1);
  const tier = TIERS[index];
  const next = TIERS[index + 1];
  const progress = next ? Math.round(((level - tier.minLevel) / (next.minLevel - tier.minLevel)) * 100) : 100;
  const trophies = ACHIEVEMENTS.filter((a) => state.unlocked.includes(a.id));
  const goal = ACHIEVEMENTS.filter((a) => !state.unlocked.includes(a.id))
    .sort((a, b) => b.value(state) / b.goal - a.value(state) / a.goal)[0];
  const name = state.name || 'WARRIOR';
  const avatar = state.avatar || EMOJIS[0];

  const write = async (text, done) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(done);
    } catch {
      notify('COPY NOT ALLOWED HERE');
    }
  };
  const share = () => write(`${avatar} ${name} · Level ${level} ${tier.name}\n🔥 ${streak}-day streak · ⭐ ${state.totalXP.toLocaleString()} XP · 🏆 ${trophies.length} trophies\nASCEND – Real Life RPG`, 'HERO CARD COPIED');
  const copy = () => {
    const text = JSON.stringify(state);
    setBackup(text);
    write(text, 'BACKUP COPIED');
  };
  const restore = () => {
    try {
      const restored = migrate(JSON.parse(backup));
      if (window.confirm('Replace your current progress with this backup?')) onRestore(restored);
    } catch {
      notify('THAT IS NOT A VALID BACKUP');
    }
  };

  return (
    <div className="view-enter space-y-4">
      <style>{CSS}</style>

      {/* Hero ID card */}
      <section className="relative overflow-hidden rounded-3xl p-[2px]" style={{ background: `linear-gradient(145deg, ${accent}, transparent 35%, transparent 65%, #D4AF37)`, boxShadow: `0 0 30px ${tint(0.25)}` }}>
        <div className="relative rounded-[22px] bg-[#0C0F13] p-2 overflow-hidden">
          <div className="flex justify-between px-2 pt-1 pb-2 font-display text-[10px] font-bold tracking-[0.3em]">
            <span style={{ color: accent }}>✦ HERO ID</span>
            <span className="text-gold">TIER {tier.tier}</span>
          </div>
          <Warrior state={state} compact={false} bare />
          <div className="relative -mt-10 px-2 pb-2 text-center">
            <div className="pf-pulse mx-auto w-20 h-20 rounded-full flex items-center justify-center text-4xl bg-[#0C0F13] border-2" style={{ borderColor: accent }}>{avatar}</div>
            <div className="font-display text-3xl font-bold tracking-wider text-white mt-2 break-words">{name}</div>
            <div className="text-[11px] font-display tracking-[0.25em]" style={{ color: accent }}>{state.activeTitle}</div>
            {state.motto && <div className="text-xs italic text-slate-400 mt-1 break-words">“{state.motto}”</div>}
            <button onClick={share} className={`${button} w-full mt-3`}>📤 Copy my hero card</button>
          </div>
          <div className="pf-shine absolute inset-y-0 left-0 w-1/4 pointer-events-none bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        </div>
      </section>

      {/* Power numbers */}
      <section className="grid grid-cols-4 gap-2">
        {[['⭐', level, 'Level'], ['🔥', streak, 'Streak'], ['💎', state.totalXP.toLocaleString(), 'XP'], ['🏆', trophies.length, 'Trophies']].map(([icon, value, label]) => (
          <div key={label} className="glass-card rounded-2xl py-3 text-center">
            <div className="text-xl">{icon}</div>
            <div className="font-display text-base font-bold text-white">{value}</div>
            <div className="text-[9px] font-display tracking-widest uppercase text-slate-500">{label}</div>
          </div>
        ))}
      </section>

      {/* Avatar unlocks and evolution path */}
      <section className="glass-card rounded-2xl p-4">
        <h3 className={heading}>Warrior Avatars</h3>
        <p className="text-[11px] text-slate-400 mt-1 mb-3">Evolve to unlock new ones.</p>
        <div className="grid grid-cols-3 gap-2">
          {TIERS.slice(0, EMOJIS.length).map((t, i) => {
            const locked = level < t.minLevel;
            const picked = avatar === EMOJIS[i];
            return (
              <button key={t.tier} disabled={locked} onClick={() => onPatch({ avatar: EMOJIS[i] })} aria-pressed={picked}
                className="rounded-2xl border py-3 text-center active:scale-95 transition"
                style={{ borderColor: picked ? accent : 'rgba(255,255,255,.08)', background: picked ? tint(0.14) : 'rgba(0,0,0,.25)' }}>
                <div className={`text-3xl ${locked ? 'grayscale opacity-40' : ''}`}>{EMOJIS[i]}</div>
                <div className="text-[10px] font-display tracking-wider text-slate-300 mt-1">{t.name}</div>
                <div className="text-[9px] text-slate-500">{locked ? `🔒 Level ${t.minLevel}` : picked ? '✓ Equipped' : 'Tap to equip'}</div>
              </button>
            );
          })}
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-[11px] font-display tracking-wider text-slate-400 mb-1">
            <span>{next ? `NEXT: ${next.name.toUpperCase()}` : 'FINAL FORM REACHED'}</span>
            <span>{next ? `LVL ${level} / ${next.minLevel}` : '100%'}</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${progress}%`, background: accent }} /></div>
        </div>
      </section>

      {/* Trophy room */}
      <section className="glass-card rounded-2xl p-4">
        <h3 className={heading}>Trophy Room</h3>
        <div className="flex gap-2 overflow-x-auto mt-3 pb-1">
          {trophies.map((a) => (
            <div key={a.id} className="shrink-0 w-24 rounded-2xl border border-gold/40 bg-gold/10 p-2 text-center">
              <div className="text-2xl">🏆</div>
              <div className="text-[10px] font-display font-bold text-white leading-tight">{a.title}</div>
            </div>
          ))}
          {!trophies.length && <div className="text-xs text-slate-500">Finish missions to win your first trophy.</div>}
        </div>
        {goal && (
          <div className="mt-3 rounded-xl bg-black/30 border border-white/10 p-3">
            <div className="text-[10px] font-display tracking-widest text-gold">🎯 NEXT TROPHY</div>
            <div className="flex justify-between text-sm text-white mt-1"><span>{goal.title}</span><span className="text-slate-400 text-xs">{Math.min(goal.value(state), goal.goal)} / {goal.goal}</span></div>
            <div className="text-[11px] text-slate-400">{goal.desc}</div>
          </div>
        )}
      </section>

      {/* Identity */}
      <section className="glass-card rounded-2xl p-4 space-y-3">
        <h3 className={heading}>Your Identity</h3>
        <label className="block text-[11px] text-slate-400">Hero name
          <input maxLength={20} value={state.name || ''} onChange={(e) => onPatch({ name: e.target.value })} className={`${input} mt-1`} />
        </label>
        <label className="block text-[11px] text-slate-400">Battle motto
          <input maxLength={60} value={state.motto || ''} placeholder="e.g. No zero days" onChange={(e) => onPatch({ motto: e.target.value })} className={`${input} mt-1`} />
        </label>
      </section>

      <section className="glass-card rounded-2xl p-4 space-y-3">
        <h3 className={heading}>⏰ Daily War Horn</h3>
        <div className="flex gap-2">
          <input type="time" aria-label="Reminder time" value={state.reminder.time} onChange={(e) => e.target.value && onReminder({ time: e.target.value })} className={input} />
          <button onClick={() => onReminder({ on: !state.reminder.on })} className={`${button} !flex-none w-28`}>{state.reminder.on ? '🔔 On' : '🔕 Off'}</button>
        </div>
        {!canRemind() && <p className="text-[11px] text-slate-400">Notifications work in the Android app, not in the browser.</p>}
      </section>

      {/* Backup and reset, closed by default */}
      <section className="glass-card rounded-2xl p-4">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className={`${heading} w-full flex justify-between`}>
          <span>🔐 Vault</span><span>{open ? '▲' : '▼'}</span>
        </button>
        {open && (
          <div className="space-y-3 mt-3">
            <p className="text-[11px] text-slate-400">Progress stays on this device. Copy a backup and keep it safe. To restore, paste it here.</p>
            <textarea aria-label="Backup text" rows={3} value={backup} onChange={(e) => setBackup(e.target.value)} placeholder="Paste backup here" className={input} />
            <div className="flex gap-2">
              <button onClick={copy} className={button}>Copy backup</button>
              <button onClick={restore} disabled={!backup} className={`${button} disabled:opacity-40`}>Restore</button>
            </div>
            <button onClick={() => onReset('fresh')} className="w-full py-2.5 rounded-xl border border-red-500/35 bg-red-500/10 text-red-300 font-display text-xs font-bold tracking-widest uppercase">Start again from Level 1</button>
          </div>
        )}
      </section>
    </div>
  );
}