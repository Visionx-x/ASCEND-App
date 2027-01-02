import { FrameArt } from '../components/Frame.jsx';
import Guardian from '../components/Guardian.jsx';
import { useEffect, useRef, useState } from 'react';
import Warrior from '../components/Warrior.jsx';
import { loadArena } from '../lib/arena.js';
import { TIERS } from '../lib/constants.js';
import { levelOf, tierIndexOf, weekStart } from '../lib/game.js';
import { HeroArt, RARITY, frameOf, frameStyle, heroOf } from './items.jsx';
import { Emblem, TitleBadge } from '../components/Titles.jsx';
import './arena.css';

const LEAGUE = [
  'M4 14v-2a8 8 0 0116 0v2M4 14h3v6H4zM17 14h3v6h-3z',
  'M4 4l11 11M20 4L9 15M6 13l5 5M18 13l-5 5M5 19l2-2M19 19l-2-2',
  'M13 2L4 14h7l-1 8 9-12h-7z',
  'M3 18h18M4 15L3 6l5 4 4-6 4 6 5-4-1 9z',
  'M5 4h11v6H5zM16 5h3v4h-3M10 10v11',
  'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',
];
const Glyph = ({ d, className = 'w-6 h-6', color = '#fff' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

// white or grey character colours look washed out, so skip them
function vivid(hex) {
  if (!hex) return null;
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return Math.max(...v) - Math.min(...v) > 60 ? hex : null;
}

function Face({ p, state, size, color }) {
  const hero = heroOf(p.skin);
  return (
    <div className="relative mx-auto shrink-0" style={{ width: size, height: size }}>
    <div className="rounded-full overflow-hidden flex items-center justify-center mx-auto relative" style={{ width: size, height: size, clipPath: 'circle(50%)', background: `radial-gradient(circle, ${color}55, #070b16 75%)`, border: `3px solid ${color}`, ...frameStyle(p.frame) }}>
      {hero ? <HeroArt hero={hero} className="w-full h-full" />
        : p.id === 'me' ? <Warrior state={state} bare />
          : <span className="font-display font-bold text-white" style={{ fontSize: size * 0.4 }}>{p.name.charAt(0).toUpperCase()}</span>}
    </div>
      <FrameArt id={p.frame} />
    </div>
  );
}

export default function Arena({ state }) {
  const mine = tierIndexOf(state);
  const [picked, setPicked] = useState(mine);
  const [stages, setStages] = useState(null);
  const [failed, setFailed] = useState(false);
  const row = useRef(null);

  // refresh often, so the fight for first place feels live
  useEffect(() => {
    const load = () => loadArena().then((s) => { setStages(s); setFailed(false); }).catch((e) => { console.error(e); setFailed(true); });
    load();
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const box = row.current;
    const el = box?.children[picked];
    if (el) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2 });
  }, [!!stages, picked]);

  if (!stages) return <p className="text-center text-sm text-slate-400 py-10">{failed ? 'Sign in on the More page and check your internet to enter the Arena.' : 'Entering the Arena…'}</p>;

  const start = weekStart(state.today);
  const me = {
    id: 'me', name: state.name || 'WARRIOR', level: levelOf(state), title: state.activeTitle, skin: state.skin, frame: state.frame,
    weekXP: Object.entries(state.history).reduce((n, [day, xp]) => (day >= start ? n + xp : n), 0),
  };
  const ranked = (picked === mine ? [...stages[picked].top, me] : [...stages[picked].top]).sort((a, b) => b.weekXP - a.weekXP);
  const [king, ...others] = ranked;
  const myRank = ranked.findIndex((p) => p.id === 'me') + 1;
  const color = TIERS[picked].color;
  const left = Math.ceil((new Date(`${start}T00:00:00`).getTime() + 7 * 86400000 - Date.now()) / 3600000);
  const name = (p) => `${p.name}${p.id === 'me' ? ' (you)' : ''}`;

  return (
    <div className="ui-app view-enter space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold text-white">Arena</h2>
          <p className="text-xs text-slate-400">{stages.reduce((n, s) => n + s.total, 0)} heroes fighting this week</p>
        </div>
        {left > 0 && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">Ends in {Math.floor(left / 24)}d {left % 24}h</span>}
      </div>

      <div ref={row} className="relative flex gap-3 overflow-x-auto py-2 px-1" style={{ scrollbarWidth: 'none' }} onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
        {TIERS.map((t, i) => (
          <button key={t.tier} onClick={() => setPicked(i)} aria-pressed={picked === i} className="shrink-0 w-20 text-center">
            <span className={`ar-badge mx-auto ${picked === i ? 'ar-on' : ''}`} style={{ '--c': t.color }}><Glyph d={LEAGUE[i % LEAGUE.length]} className="w-7 h-7" /></span>
            <span className="block text-[11px] font-bold text-white mt-1 truncate">{t.name}</span>
            <span className="block text-[10px] text-slate-400">{i === mine ? 'Your league' : `${stages[i].total} heroes`}</span>
          </button>
        ))}
      </div>

      {!king ? (
        <Guardian key={picked} tier={picked} league={TIERS[picked].name} color={color} level={me.level} need={TIERS[picked].minLevel} />
      ) : (
        <div key={picked} className="space-y-3">
          <section className="ar-champ ar-in" style={{ '--c': vivid(heroOf(king.skin)?.color) || RARITY[frameOf(king.frame)?.rarity] || color }} aria-label={`Number one: ${name(king)}`}>
            <div className="ar-glow" />
            {[12, 34, 58, 80, 93].map((x, i) => <i key={x} className="ar-ember" style={{ left: `${x}%`, animationDelay: `${i * 0.6}s` }} />)}
            <div className="relative text-center">
              <div className="ar-crown"><Glyph d={LEAGUE[3]} className="w-8 h-8 mx-auto" color="#ffd45e" /></div>
              <div className="ar-rank">Champion · #1</div>
              <div className="font-display text-3xl font-bold text-white break-words leading-tight mt-1">{name(king)}</div>
            </div>
            <div className="relative grid grid-cols-2 items-center gap-2 mt-2">
              <div className="ar-portrait mx-auto">
                <div className="ar-halo" />
                <div className="ar-face"><Face p={king} state={state} size={124} color="var(--c)" /></div>
              </div>
              <div className="ar-title min-w-0 text-center">
                {king.title ? (<>
                  <Emblem name={king.title} className="ar-emblem w-full max-w-[150px] mx-auto" />
                  <TitleBadge name={king.title} small />
                </>) : <p className="text-xs text-slate-300">No title yet</p>}
              </div>
            </div>
            <div className="relative grid grid-cols-2 gap-2 mt-3">
              <div className="ar-stat"><span className="font-display text-2xl font-bold text-amber-300">{king.weekXP.toLocaleString()}</span><span>XP this week</span></div>
              <div className="ar-stat"><span className="font-display text-2xl font-bold text-white">{king.level}</span><span>Level</span></div>
            </div>
          </section>

          <ol className="space-y-2" start={2}>
            {Array.from({ length: Math.max(4, others.length) }, (_, i) => {
              const p = others[i];
              const rank = i + 2;
              const metal = rank === 2 ? '#cfd8e6' : rank === 3 ? '#e0915a' : '#64748b';
              return (
                <li key={p?.id || `open-${rank}`} className="ar-in flex items-center gap-3 rounded-2xl px-3 py-2" style={{ animationDelay: `${Math.min(i, 8) * 0.05}s`, background: p?.id === 'me' ? 'rgb(var(--accent) / .18)' : rank < 4 ? `linear-gradient(90deg, ${metal}2e, #ffffff08)` : '#ffffff08', border: `1px ${p ? 'solid' : 'dashed'} ${p?.id === 'me' ? 'rgb(var(--accent))' : `${metal}66`}` }}>
                  <span className="w-7 text-center font-display text-lg font-bold" style={{ color: metal }}>{rank}</span>
                  {p ? <Face p={p} state={state} size={42} color={rank < 4 ? metal : color} />
                    : <span className="ar-open w-[42px] h-[42px] shrink-0 rounded-full flex items-center justify-center text-lg font-bold" style={{ border: `2px dashed ${metal}`, color: metal }}>?</span>}
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-bold text-white truncate">{p ? name(p) : 'Open spot'}</span>
                    <span className="block text-[11px] text-slate-400 truncate">{p ? `Level ${p.level}${p.title ? ` · ${p.title}` : ''}` : ['Think you can take second?', 'Bronze is unclaimed. Too scared?', 'Is top five too much for you?', 'One quest could put you here.', 'Your rival has not shown up. Have you?', 'Talk less, finish quests.', 'This seat hates excuses.', 'Still watching? Take it.', 'The last seat. No excuses left.'][(rank - 2) % 9]}</span>
                  </span>
                  {p && <span className="text-xs font-bold text-amber-300">{p.weekXP.toLocaleString()} XP</span>}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {picked === mine && (
        <section className="ui-panel rounded-3xl p-4 space-y-3">
          <h3 className="font-display text-base font-bold text-white">Prove yourself this week</h3>
          {[[500, 'Warm up', 'Anyone can start. Can you?'], [1500, 'Contender', 'Most people stop before this.'], [3000, 'Unstoppable', 'Only the relentless get here.']].map(([goal, title, dare]) => {
            const got = me.weekXP >= goal;
            return (
              <div key={goal}>
                <div className="flex justify-between text-xs"><span className="font-bold text-white">{got ? '✓ ' : ''}{title}</span><span className={got ? 'text-emerald-400' : 'text-slate-400'}>{Math.min(me.weekXP, goal).toLocaleString()} / {goal.toLocaleString()} XP</span></div>
                <div className="h-2 mt-1 rounded-full bg-white/10 overflow-hidden"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, (me.weekXP / goal) * 100)}%`, background: got ? '#34d399' : 'linear-gradient(90deg,#ffb52e,#ffe9a3)' }} /></div>
                <div className="text-[11px] text-slate-400 mt-0.5">{got ? 'Conquered.' : dare}</div>
              </div>
            );
          })}
        </section>
      )}

      {picked === mine && myRank > 0 && (
        <div className="sticky bottom-0 rounded-2xl p-3 text-center text-sm font-bold text-white" style={{ background: '#101a30f2', border: '1px solid rgb(var(--accent))' }}>
          {myRank === 1 ? 'You hold the throne. Defend it!' : `You are #${myRank}. ${(ranked[myRank - 2].weekXP - me.weekXP + 1).toLocaleString()} XP to pass ${ranked[myRank - 2].name}.`}
        </div>
      )}
    </div>
  );
}
