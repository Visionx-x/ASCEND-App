import { useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import custom from '../data/custom.json';
import { ACHIEVEMENTS, dailyXP, doneCount, levelOf, rankFor, todaysMissions } from '../lib/game.js';

const SEEN = 'ascend-seen';
const readSeen = () => {
  try { return JSON.parse(localStorage.getItem(SEEN)) || []; } catch { return []; }
};

/* Everything worth telling the player, built from their saved progress */
function notices(state) {
  const list = [];
  const add = (id, group, icon, title, text) => list.push({ id, group, icon, title, text });
  [...(state.missedLog || [])].reverse().forEach((m) => add(`missed:${m.day}`, 'Missed', '💀', `${m.names.length} missed on ${m.day}`, `${m.names.join(', ')}. You lost ${m.xp} XP.`));
  const pending = todaysMissions(state).length - doneCount(state);
  if (pending > 0) add(`pending:${state.today}`, 'Today', '🎯', `${pending} ${pending === 1 ? 'quest' : 'quests'} waiting`, 'Finish today to keep your streak.');
  if (state.chestDay !== state.today && doneCount(state) > 0) add(`chest:${state.today}`, 'Today', '🎁', 'Loot Chest ready', 'Open it from More.');
  custom.heroes.filter((h) => !h.hidden).forEach((h) => add(`hero:${h.id}`, 'New in the Shop', '👑', `${h.name} arrived`, `${h.rarity} hero, ${h.price} coins.`));
  custom.titles.filter((t) => !t.hidden).forEach((t) => add(`title:${t.name}`, 'New in the Shop', '🏆', `New title: ${t.name}`, `${t.rarity}, ${t.price} coins.`));
  ACHIEVEMENTS.filter((a) => state.unlocked?.includes(a.id)).forEach((a) => add(`won:${a.id}`, 'Rewards', '🥇', a.title, a.desc));
  return list;
}

const round = 'relative w-11 h-11 rounded-2xl flex items-center justify-center text-xl text-white border active:scale-90 transition';
const glass = { borderColor: 'rgb(var(--accent) / .35)', background: 'rgb(var(--accent) / .12)' };

export default function Header({ state, onProfile }) {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(readSeen);
  const list = notices(state);
  const fresh = list.filter((n) => !seen.includes(n.id)).length;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const close = () => {
    const ids = list.map((n) => n.id);
    setSeen(ids);
    try { localStorage.setItem(SEEN, JSON.stringify(ids)); } catch { /* storage full: they stay unread */ }
    setOpen(false);
  };

  return (
    <header className="safe-top relative z-20 flex items-center justify-between gap-3 px-4 pb-3 border-b border-white/10">
      <div className="min-w-0">
        <div className="text-[11px] tracking-[0.15em] uppercase text-slate-400 truncate">{greeting}, {state.name || 'Warrior'}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="rounded-lg border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap" style={{ ...glass, color: 'rgb(var(--accent))' }}>{rankFor(levelOf(state))}</span>
          <span className="text-xs font-bold text-gold whitespace-nowrap">+{dailyXP(state)} XP</span>
        </div>
      </div>
      <div className="flex gap-2 shrink-0">
        <button onClick={() => setOpen(true)} aria-label={`Notifications, ${fresh} new`} className={round} style={glass}>
          <Icon e="🔔" />
          {fresh > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{fresh > 9 ? '9+' : fresh}</span>}
        </button>
        <button onClick={onProfile} aria-label="Profile" className={round} style={glass}><Icon e="⚔" /></button>
      </div>

      {open && createPortal(
        <div onClick={close} className="fixed inset-0 z-[80] flex items-start justify-center p-3" style={{ background: '#02040ab3', backdropFilter: 'blur(14px)' }}>
          <div role="dialog" aria-label="Notifications" onClick={(e) => e.stopPropagation()} className="view-enter w-full max-w-sm max-h-[80vh] overflow-y-auto rounded-3xl border border-white/10 p-4 mt-10" style={{ background: '#101624' }}>
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-display text-xl font-bold text-white">Notifications</h2>
              <button onClick={close} className="text-xs text-slate-300 px-3 py-1.5 rounded-full bg-white/10">Close</button>
            </div>
            {!list.length && <p className="text-center text-sm text-slate-400 py-8">You are all caught up.</p>}
            {['Missed', 'Today', 'New in the Shop', 'Rewards'].map((group) => {
              const items = list.filter((n) => n.group === group);
              if (!items.length) return null;
              return (
                <section key={group} className="mb-3">
                  <h3 className="text-[11px] tracking-[0.15em] uppercase text-slate-400 mb-1.5">{group}</h3>
                  {items.map((n) => (
                    <div key={n.id} className="flex gap-3 rounded-2xl p-3 mb-1.5 bg-white/5" style={seen.includes(n.id) ? undefined : { border: '1px solid rgb(var(--accent) / .5)' }}>
                      <span className="text-2xl"><Icon e={n.icon} /></span>
                      <span className="min-w-0"><span className="block text-sm font-bold text-white">{n.title}</span><span className="block text-xs text-slate-400">{n.text}</span></span>
                    </div>
                  ))}
                </section>
              );
            })}
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
