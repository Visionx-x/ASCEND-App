import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import custom from '../data/custom.json';
import { loadArena } from '../lib/arena.js';
import { ACHIEVEMENTS, XP_PER_LEVEL, dailyXP, doneCount, levelOf, rankFor, tierIndexOf, todaysMissions, weekStart } from '../lib/game.js';
import './header.css';

const SEEN = 'ascend-seen';
const readSeen = () => {
  try { return JSON.parse(localStorage.getItem(SEEN)) || []; } catch { return []; }
};

// Levels where each rank begins (same numbers as rankFor in game.js)
const RANK_LEVELS = [1, 6, 10, 16, 20];

function rankBar(state) {
  const level = levelOf(state);
  const next = RANK_LEVELS.find((l) => l > level);
  if (!next) return { pct: 100, text: 'Top rank' };
  const from = [...RANK_LEVELS].reverse().find((l) => l <= level);
  const start = (from - 1) * XP_PER_LEVEL;
  const end = (next - 1) * XP_PER_LEVEL;
  return {
    pct: Math.max(0, Math.min(100, ((state.levelXP - start) / (end - start)) * 100)),
    text: `${(end - state.levelXP).toLocaleString()} XP to ${rankFor(next).split(' · ')[0]}`,
  };
}

// My place in my league. 0 means unknown (signed out or offline).
function useArenaRank(state) {
  const [rank, setRank] = useState(0);
  const start = weekStart(state.today);
  const mine = Object.entries(state.history).reduce((n, [day, xp]) => (day >= start ? n + xp : n), 0);
  const tier = tierIndexOf(state);
  useEffect(() => {
    let alive = true;
    const load = () => loadArena()
      .then((stages) => { if (alive) setRank(1 + stages[tier].top.filter((p) => p.weekXP >= mine).length); })
      .catch(() => { if (alive) setRank(0); });
    const first = setTimeout(load, 1500); // wait until the newest progress is saved
    const timer = setInterval(load, 60000);
    return () => { alive = false; clearTimeout(first); clearInterval(timer); };
  }, [mine, tier]);
  return rank;
}

/* Everything worth telling the player. "to" is the page a tap opens. */
function notices(state, rank) {
  const list = [];
  const add = (id, group, icon, title, text, to) => list.push({ id, group, icon, title, text, to });
  [...(state.missedLog || [])].reverse().forEach((m) => add(`missed:${m.day}`, 'Missed', '💀', `${m.names.length} missed on ${m.day}`, `${m.names.join(', ')}. You lost ${m.xp} XP.`, 'missions'));
  const pending = todaysMissions(state).length - doneCount(state);
  if (pending > 0) add(`pending:${state.today}`, 'Today', '🎯', `${pending} ${pending === 1 ? 'quest' : 'quests'} waiting`, 'Finish today to keep your streak.', 'missions');
  if (state.chestDay !== state.today && doneCount(state) > 0) add(`chest:${state.today}`, 'Today', '🎁', 'Loot Chest ready', 'Tap to open it.', 'chest');
  if (rank > 0) add(`rank:${weekStart(state.today)}:${rank}`, 'Today', '⚔', rank === 1 ? 'You are first in your league' : `You are #${rank} in your league`, rank === 1 ? 'Defend your throne.' : 'Finish quests to climb.', 'arena');
  custom.heroes.filter((h) => !h.hidden).forEach((h) => add(`hero:${h.id}`, 'New in the Shop', '👑', `${h.name} arrived`, `${h.rarity} hero, ${h.price} coins.`, 'shop'));
  custom.titles.filter((t) => !t.hidden).forEach((t) => add(`title:${t.name}`, 'New in the Shop', '🏆', `New title: ${t.name}`, `${t.rarity}, ${t.price} coins.`, 'shop'));
  ACHIEVEMENTS.filter((a) => state.unlocked?.includes(a.id)).forEach((a) => add(`won:${a.id}`, 'Rewards', '🥇', a.title, a.desc, 'character'));
  return list;
}

export default function Header({ state, onProfile, onOpen }) {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(readSeen);
  const rank = useArenaRank(state);
  const list = notices(state, rank);
  const fresh = list.filter((n) => !seen.includes(n.id)).length;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const bar = rankBar(state);
  const still = state.settings.reducedMotion;

  const close = () => {
    const ids = list.map((n) => n.id);
    setSeen(ids);
    try { localStorage.setItem(SEEN, JSON.stringify(ids)); } catch { /* storage full: they stay unread */ }
    setOpen(false);
  };
  const go = (page) => { close(); onOpen(page); };

  return (
    <header className="safe-top relative z-20 flex items-center justify-between gap-3 px-4 pb-3 border-b border-white/10">
      <button onClick={onProfile} aria-label="Open profile" className="min-w-0 flex-1 text-left active:scale-[.98] transition">
        <span className="block text-[11px] tracking-[0.15em] uppercase text-slate-400 truncate">{greeting}, {state.name || 'Warrior'}</span>
        <span className="flex items-center gap-2 mt-1">
          <span className="hd-chip rounded-lg border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap">{rankFor(levelOf(state))}</span>
          <span className="text-xs font-bold text-gold whitespace-nowrap">+{dailyXP(state)} XP</span>
        </span>
        <span className="block h-1.5 mt-1.5 max-w-[210px] rounded-full bg-white/10 overflow-hidden"><span className="hd-fill block h-full rounded-full" style={{ width: `${bar.pct}%` }} /></span>
        <span className="block text-[10px] text-slate-500 mt-0.5">{bar.text}</span>
      </button>
      <div className="flex gap-2.5 shrink-0">
        <button onClick={() => setOpen(true)} aria-label={`Notifications, ${fresh} new`} className="hd-bubble">
          <span className={fresh > 0 && !still ? 'hd-ring' : ''}><Icon e="🔔" /></span>
          {fresh > 0 && <span className="hd-badge">{fresh > 9 ? '9+' : fresh}</span>}
        </button>
        <button onClick={() => onOpen('arena')} aria-label={rank ? `Arena, you are number ${rank}` : 'Arena'} className="hd-bubble">
          <Icon e="⚔" />
          {rank > 0 && <span className="hd-rank">#{rank > 99 ? '99+' : rank}</span>}
        </button>
      </div>

      {open && createPortal(
        <div onClick={close} className="fixed inset-0 z-[80] flex items-start justify-center p-3" style={{ background: '#02040ab3', backdropFilter: 'blur(14px)' }}>
          <div role="dialog" aria-label="Notifications" onClick={(e) => e.stopPropagation()} className={`${still ? '' : 'view-enter'} w-full max-w-sm max-h-[80vh] overflow-y-auto rounded-3xl border border-white/10 p-4 mt-10`} style={{ background: '#101624' }}>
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
                    <button key={n.id} onClick={() => go(n.to)} className="w-full text-left flex items-center gap-3 rounded-2xl p-3 mb-1.5 bg-white/5 active:scale-[.98] transition" style={seen.includes(n.id) ? undefined : { border: '1px solid rgb(var(--accent) / .5)' }}>
                      <span className="text-2xl"><Icon e={n.icon} /></span>
                      <span className="min-w-0 flex-1"><span className="block text-sm font-bold text-white">{n.title}</span><span className="block text-xs text-slate-400">{n.text}</span></span>
                      <span className="text-slate-500" aria-hidden="true">›</span>
                    </button>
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
