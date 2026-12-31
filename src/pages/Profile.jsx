import { useState } from 'react';
import { levelOf, streakOf } from '../lib/game.js';
import { AVATARS } from '../lib/constants.js';
import { canRemind } from '../lib/reminders.js';
import { migrate } from '../lib/storage.js';

const TOGGLES = [
  ['ambientParticles', 'Ambient Particles', 'Floating emerald energy field'],
  ['hapticVisuals', 'XP Burst Visuals', 'Animated orb particles on check'],
  ['reducedMotion', 'Reduced Motion', 'Pause idle & scan animations'],
  ['soundFx', 'Sound Effects', 'Subtle audio chimes on XP gain'],
];
const heading = 'font-display text-xs font-bold tracking-[0.2em] uppercase text-slate-300';

const input = 'w-full px-3 py-2 rounded-xl bg-[#111519] border border-white/10 text-sm text-white select-text';
const button = 'flex-1 py-2.5 rounded-xl border border-emerald-accent/35 bg-emerald-accent/10 text-emerald-glow font-display text-xs font-bold tracking-widest uppercase';

export default function Profile({ state, onSetting, onReset, onPatch, onReminder, onRestore, notify }) {
  const [backup, setBackup] = useState('');

  const copy = async () => {
    const text = JSON.stringify(state);
    setBackup(text);
    try {
      await navigator.clipboard.writeText(text);
      notify('BACKUP COPIED');
    } catch {
      notify('SELECT THE TEXT AND COPY IT');
    }
  };
  const restore = () => {
    try {
      const next = migrate(JSON.parse(backup));
      if (window.confirm('Replace your current progress with this backup?')) onRestore(next);
    } catch {
      notify('THAT IS NOT A VALID BACKUP');
    }
  };

  return (
    <div className="view-enter space-y-4">
      <section className="glass-card-emerald rounded-2xl p-5 flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-accent/40 to-purple-deep/40 border border-emerald-glow/40 flex items-center justify-center font-display text-2xl font-bold text-white">{state.avatar}</div>
        <div>
          <div className="font-display text-xl font-bold tracking-wider text-white">{state.name || 'WARRIOR'}</div>
          <div className="text-xs font-display tracking-widest text-emerald-glow">{state.activeTitle}</div>
          <div className="text-[11px] text-slate-300 mt-1">Level {levelOf(state)} · {state.totalXP.toLocaleString()} Total XP · {streakOf(state)}-Day Streak</div>
        </div>
      </section>
      <section className="glass-card rounded-2xl p-4 space-y-3">
        <h3 className={heading}>Your Warrior</h3>
        <input aria-label="Your name" maxLength={20} value={state.name} onChange={(e) => onPatch({ name: e.target.value })} className={input} />
        <div className="flex justify-between">
          {AVATARS.map((a) => (
            <button key={a} aria-label={`Avatar ${a}`} onClick={() => onPatch({ avatar: a })} className={`w-10 h-10 rounded-xl border text-lg ${state.avatar === a ? 'border-emerald-glow bg-emerald-accent/20' : 'border-white/10'}`}>{a}</button>
          ))}
        </div>
      </section>
      <section className="glass-card rounded-2xl p-4 space-y-3">
        <h3 className={heading}>Daily Reminder</h3>
        <div className="flex gap-2">
          <input type="time" aria-label="Reminder time" value={state.reminder.time} onChange={(e) => e.target.value && onReminder({ time: e.target.value })} className={input} />
          <button onClick={() => onReminder({ on: !state.reminder.on })} className={button}>{state.reminder.on ? 'On' : 'Off'}</button>
        </div>
        {!canRemind() && <p className="text-[11px] text-slate-400">Notifications work in the Android app, not in the browser.</p>}
      </section>
      <section className="glass-card rounded-2xl p-4 space-y-3.5">
        <h3 className={heading}>System Settings</h3>
        {TOGGLES.map(([key, name, desc]) => {
          const on = state.settings[key];
          return (
            <div key={key} className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-white">{name}</div>
                <div className="text-[11px] text-slate-400">{desc}</div>
              </div>
              <button role="switch" aria-checked={on} aria-label={name} onClick={() => onSetting(key)} className={`w-11 h-6 shrink-0 rounded-full p-0.5 toggle-track ${on ? 'bg-emerald-accent' : 'bg-white/10'}`}>
                <div className={`w-5 h-5 rounded-full bg-white toggle-thumb ${on ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          );
        })}
      </section>
      <section className="glass-card rounded-2xl p-4 space-y-3">
        <h3 className={heading}>Backup &amp; Restore</h3>
        <p className="text-[11px] text-slate-400">Progress stays on this device. Copy a backup and save it somewhere safe. To restore, paste it here.</p>
        <textarea aria-label="Backup text" rows={3} value={backup} onChange={(e) => setBackup(e.target.value)} placeholder="Paste backup here" className={input} />
        <div className="flex gap-2">
          <button onClick={copy} className={button}>Copy backup</button>
          <button onClick={restore} disabled={!backup} className={`${button} disabled:opacity-40`}>Restore</button>
        </div>
      </section>
      <section className="glass-card rounded-2xl p-4 flex gap-2">
        {[['demo', 'Reset demo data'], ['fresh', 'Start from Level 1']].map(([kind, text]) => (
          <button key={kind} onClick={() => onReset(kind)} className="flex-1 py-2.5 rounded-xl border border-red-500/35 bg-red-500/10 text-red-300 font-display text-xs font-bold tracking-widest uppercase">{text}</button>
        ))}
      </section>
    </div>
  );
}
