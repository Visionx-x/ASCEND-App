import Icon from '../components/Icon.jsx';
import { useState } from 'react';
import Warrior from '../components/Warrior.jsx';
import { ACHIEVEMENTS, levelOf, streakOf } from '../lib/game.js';
import { TIERS } from '../lib/constants.js';
import { canRemind } from '../lib/reminders.js';
import { makeBackup, readBackup } from '../lib/storage.js';

/* One emoji per evolution tier. Reach the tier to unlock it. */
import { HeroArt, frameStyle, heroOf } from './items.jsx';

const EMOJIS = ['🎧', '⚔️', '⚡', '👑', '🔨', '🛡️'];
const accent = 'rgb(var(--accent, 0 255 156))';
const tint = (a) => `rgb(var(--accent, 0 255 156) / ${a})`;

const CSS = `
.pf-in{animation:pfIn .3s ease-out both}
@keyframes pfIn{from{opacity:0;transform:translateY(10px)}}
.pf-pulse{animation:pfPulse 2.4s ease-in-out infinite}
@keyframes pfPulse{50%{box-shadow:0 0 22px rgb(var(--accent, 0 255 156) / .8)}}
.reduced-motion .pf-in,.reduced-motion .pf-pulse{animation:none}
@media (prefers-reduced-motion:reduce){.pf-in,.pf-pulse{animation:none}}
`;

const panel = 'ui-panel rounded-3xl p-4';
const heading = 'font-display text-base font-bold text-white';
const input = 'w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white select-text';
const button = 'ui-go flex-1 py-2.5 rounded-xl font-display text-xs font-bold tracking-wider';

export default function Profile({ state, onReset, onPatch, onReminder, onRestore, notify }) {
  const [backup, setBackup] = useState('');
  const [tab, setTab] = useState('Hero');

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
  const share = () => write(`${name} · Level ${level} ${tier.name}\n${streak}-day streak · ${state.totalXP.toLocaleString()} XP · ${trophies.length} trophies\nASCEND – Real Life RPG`, 'HERO CARD COPIED');
  const copy = () => {
    const text = makeBackup(state);
    setBackup(text);
    write(text, 'BACKUP COPIED');
  };
  const restore = () => {
    try {
      const restored = readBackup(backup);
      if (window.confirm('Replace your current progress with this backup?')) onRestore(restored);
    } catch {
      notify('THAT IS NOT A VALID BACKUP');
    }
  };

  return (
    <div className="ui-app view-enter space-y-3">
      <style>{CSS}</style>

      {/* Compact hero card: details on the left, character on the right */}
      <section className="rounded-3xl p-4" style={{ background: `linear-gradient(140deg, ${tint(0.35)}, #0a1020 70%)`, border: `1px solid ${tint(0.5)}`, boxShadow: `0 0 26px ${tint(0.22)}` }}>
        <div className="flex items-center gap-4">
          <div className="pf-pulse w-24 h-24 shrink-0 rounded-full overflow-hidden flex items-center justify-center bg-black/40 border-2" style={{ borderColor: accent, ...frameStyle(state.frame) }}>
            {heroOf(state.skin) ? <HeroArt hero={heroOf(state.skin)} className="w-full h-full" /> : <Warrior state={state} bare />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display text-2xl font-bold text-white break-words leading-tight"><Icon e={avatar} /> {name}</div>
            <div className="text-xs font-bold" style={{ color: accent }}>{state.activeTitle}</div>
            {state.motto && <div className="text-xs italic text-slate-300 mt-1 break-words">“{state.motto}”</div>}
            <span className="inline-block mt-2 rounded-full px-3 py-0.5 text-[10px] font-bold text-slate-300 bg-white/10">● SAVED ON DEVICE</span>
          </div>
        </div>
        <div className="flex justify-between text-[11px] text-slate-300 mt-3 mb-1">
          <span>Level {level}, {tier.name}</span>
          <span>{next ? `${next.name} at ${next.minLevel}` : 'Final form'}</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${progress}%`, background: accent }} /></div>
        <div className="grid grid-cols-3 mt-3 text-center">
          {[[streak, 'Streak'], [state.totalXP.toLocaleString(), 'XP'], [trophies.length, 'Trophies']].map(([value, label]) => (
            <div key={label}>
              <div className="font-display text-lg font-bold text-white">{value}</div>
              <div className="text-[11px] text-slate-400">{label}</div>
            </div>
          ))}
        </div>
        <button onClick={share} className={`${button} w-full mt-3`}><Icon e="📤" /> Copy my hero card</button>
      </section>

      <div className="ui-panel rounded-2xl p-1 flex gap-1" role="tablist">
        {['Hero', 'Trophies', 'Settings'].map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`flex-1 py-2 rounded-xl text-sm font-display font-bold ${tab === t ? 'ui-go' : 'text-slate-300'}`}>{t}</button>
        ))}
      </div>

      <div key={tab} className="pf-in space-y-3">
        {tab === 'Hero' && (<>
          <section className={panel}>
            <h3 className={heading}>Warrior avatars</h3>
            <p className="text-[11px] text-slate-400 mb-3">Swipe to see them all. Evolve to unlock new ones.</p>
            <div className="flex gap-2 overflow-x-auto snap-x pb-1" style={{ scrollbarWidth: 'none' }} onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
              {TIERS.slice(0, EMOJIS.length).map((t, i) => {
                const locked = level < t.minLevel;
                const picked = avatar === EMOJIS[i];
                return (
                  <button key={t.tier} disabled={locked} onClick={() => onPatch({ avatar: EMOJIS[i] })} aria-pressed={picked}
                    className="shrink-0 w-28 snap-start rounded-2xl border py-3 text-center active:scale-95 transition"
                    style={{ borderColor: picked ? accent : '#ffffff1a', background: picked ? tint(0.18) : '#0006' }}>
                    <div className={`text-3xl ${locked ? 'grayscale opacity-40' : ''}`}><Icon e={EMOJIS[i]} /></div>
                    <div className="text-[11px] font-display font-bold text-white mt-1">{t.name}</div>
                    <div className="text-[10px] text-slate-400">{locked ? `Locked · Level ${t.minLevel}` : picked ? '✓ Equipped' : 'Tap to equip'}</div>
                  </button>
                );
              })}
            </div>
          </section>
          <section className={`${panel} space-y-3`}>
            <h3 className={heading}>Your identity</h3>
            <label className="block text-[11px] text-slate-400">Hero name
              <input maxLength={20} value={state.name || ''} onChange={(e) => onPatch({ name: e.target.value })} className={`${input} mt-1`} />
            </label>
            <label className="block text-[11px] text-slate-400">Battle motto
              <input maxLength={60} value={state.motto || ''} placeholder="e.g. No zero days" onChange={(e) => onPatch({ motto: e.target.value })} className={`${input} mt-1`} />
            </label>
          </section>
        </>)}

        {tab === 'Trophies' && (
          <section className={panel}>
            <h3 className={heading}>Trophy room</h3>
            {goal && (
              <div className="mt-3 rounded-2xl bg-black/30 border border-gold/40 p-3">
                <div className="text-[11px] text-gold"><Icon e="🎯" /> Next trophy</div>
                <div className="flex justify-between text-sm text-white mt-1"><span>{goal.title}</span><span className="text-slate-400 text-xs">{Math.min(goal.value(state), goal.goal)} / {goal.goal}</span></div>
                <div className="text-[11px] text-slate-400">{goal.desc}</div>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 mt-3">
              {trophies.map((a) => (
                <div key={a.id} className="rounded-2xl border border-gold/40 bg-gold/10 p-2 text-center">
                  <div className="text-2xl"><Icon e="🏆" /></div>
                  <div className="text-[10px] font-display font-bold text-white leading-tight">{a.title}</div>
                </div>
              ))}
            </div>
            {!trophies.length && <div className="text-xs text-slate-400 mt-2">Finish missions to win your first trophy.</div>}
          </section>
        )}

        {tab === 'Settings' && (<>
          <section className={`${panel} space-y-3`}>
            <h3 className={heading}><Icon e="⏰" /> Daily war horn</h3>
            <div className="flex gap-2">
              <input type="time" aria-label="Reminder time" value={state.reminder.time} onChange={(e) => e.target.value && onReminder({ time: e.target.value })} className={input} />
              <button onClick={() => onReminder({ on: !state.reminder.on })} className={`${button} !flex-none w-28`}><Icon e={state.reminder.on ? '🔔' : '🔕'} /> {state.reminder.on ? 'On' : 'Off'}</button>
            </div>
            {!canRemind() && <p className="text-[11px] text-slate-400">Notifications work in the Android app, not in the browser.</p>}
          </section>
          <section className={`${panel} space-y-3`}>
            <h3 className={heading}><Icon e="🔐" /> Vault</h3>
            <p className="text-[11px] text-slate-400">Progress stays on this device. Copy a backup and keep it safe. To restore, paste it here.</p>
            <textarea aria-label="Backup text" rows={3} value={backup} onChange={(e) => setBackup(e.target.value)} placeholder="Paste backup here" className={input} />
            <div className="flex gap-2">
              <button onClick={copy} className={button}>Copy backup</button>
              <button onClick={restore} disabled={!backup} className={`${button} disabled:opacity-40`}>Restore</button>
            </div>
            <button onClick={() => onReset('fresh')} className="w-full py-2.5 rounded-xl border border-red-500/35 bg-red-500/10 text-red-300 font-display text-xs font-bold tracking-wider">Start again from Level 1</button>
          </section>
        </>)}
      </div>
    </div>
  );
}
