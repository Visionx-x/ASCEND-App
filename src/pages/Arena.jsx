import Icon from '../components/Icon.jsx';
import { useEffect, useRef, useState } from 'react';
import { IS_SAMPLE, loadArena } from '../lib/arena.js';
import { TIERS } from '../lib/constants.js';
import { levelOf, tierIndexOf, weekStart } from '../lib/game.js';

import { HeroArt, frameStyle, heroOf } from './items.jsx';

const EMOJIS = ['🎧', '⚔️', '⚡', '👑', '🔨', '🛡️'];
const MEDALS = ['🥇', '🥈', '🥉'];
const CSS = `
.ar-up{animation:arUp .45s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes arUp{from{opacity:0;transform:translateY(16px)}}
.ar-crown{animation:arCrown 2s ease-in-out infinite}
@keyframes arCrown{50%{transform:translateY(-5px)}}
.reduced-motion .ar-up,.reduced-motion .ar-crown{animation:none}
@media (prefers-reduced-motion:reduce){.ar-up,.ar-crown{animation:none}}
`;
const delay = (i) => ({ animationDelay: `${i * 60}ms` });

export default function Arena({ state }) {
  const mine = tierIndexOf(state);
  const [picked, setPicked] = useState(mine);
  const [stages, setStages] = useState(null);
  const [failed, setFailed] = useState(false);
  const row = useRef(null);

  useEffect(() => {
    loadArena().then(setStages).catch(() => setFailed(true));
  }, []);

  // bring my own league into view once the row exists
  useEffect(() => {
    const box = row.current;
    const el = box?.children[mine];
    if (el) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
  }, [stages, mine]);

  if (failed) return <p className="text-center text-sm text-slate-400 py-10">The Arena could not load. Try again later.</p>;
  if (!stages) return <p className="text-center text-sm text-slate-400 py-10">Entering the Arena…</p>;

  const start = weekStart(state.today);
  const me = {
    id: 'me',
    name: state.name || 'WARRIOR',
    level: levelOf(state),
    weekXP: Object.entries(state.history).reduce((n, [day, xp]) => (day >= start ? n + xp : n), 0),
  };
  Object.assign(me, { title: state.activeTitle, skin: state.skin, frame: state.frame });
  const stage = stages[picked];
  const ranked = (picked === mine ? [...stage.top, me] : stage.top).slice().sort((a, b) => b.weekXP - a.weekXP);
  const myRank = ranked.findIndex((p) => p.id === 'me') + 1;
  const total = stages.reduce((n, s) => n + s.total, 0);
  const color = TIERS[picked].color;
  const label = (p) => `${p.name}${p.id === 'me' ? ' (you)' : ''}`;

  return (
    <div className="ui-app view-enter space-y-4">
      <style>{CSS}</style>
      <section className="rounded-3xl p-4 flex items-center justify-between" style={{ background: `linear-gradient(145deg, ${color}38, #10141f 75%)`, border: `1px solid ${color}66`, boxShadow: `0 0 20px ${color}22` }}>
        <div>
          <div className="font-display text-2xl font-bold text-white"><Icon e="⚔" /> The Arena</div>
          <div className="text-xs text-slate-400">{total} heroes fighting this week</div>
          {IS_SAMPLE && <div className="mt-2 inline-block rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-[10px] font-display tracking-widest text-gold">PREVIEW · SAMPLE PLAYERS</div>}
        </div>
        {picked === mine && (
          <div className="text-center">
            <div className="font-display text-4xl font-bold" style={{ color: 'rgb(var(--accent))' }}>#{myRank}</div>
            <div className="text-[11px] text-slate-400">your rank</div>
          </div>
        )}
      </section>

      <h3 className="text-xs tracking-[0.15em] uppercase text-slate-400">Leagues</h3>
      <section ref={row} className="relative flex gap-2 overflow-x-auto snap-x py-1" style={{ scrollbarWidth: 'none' }} onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
        {TIERS.map((t, i) => (
          <button key={t.tier} onClick={() => setPicked(i)} aria-pressed={picked === i} className="ui-card shrink-0 w-28 snap-center rounded-2xl py-3 text-center"
            style={{ background: `linear-gradient(180deg, ${t.color}${picked === i ? '66' : '1f'}, #0a1020)`, border: `1px solid ${picked === i ? t.color : '#ffffff1a'}` }}>
            <div className="text-3xl"><Icon e={EMOJIS[i]} /></div>
            <div className="text-xs font-display font-bold text-white">{t.name}</div>
            <div className="text-[10px] text-slate-400">{stages[i].total} heroes{i === mine ? ' · YOU' : ''}</div>
          </button>
        ))}
      </section>

      <section key={picked} className="space-y-3">
        <h3 className="font-display text-base font-bold text-white">Top {TIERS[picked].name} this week</h3>
        <div className="flex items-end gap-2">
          {[1, 0, 2].filter((i) => ranked[i]).map((i) => (
            <div key={ranked[i].id} className="ar-up flex-1 min-w-0 text-center rounded-2xl px-1 pb-3"
              style={{ ...delay(i), paddingTop: i === 0 ? 32 : 12, background: `linear-gradient(180deg, ${color}55, #0a1020)`, border: `1px solid ${ranked[i].id === 'me' ? 'rgb(var(--accent))' : `${color}66`}`, ...frameStyle(ranked[i].frame) }}>
              <div className={`text-3xl ${i === 0 ? 'ar-crown' : ''}`}><Icon e={MEDALS[i]} /></div>
              <div className="text-xs font-bold text-white truncate mt-1">{label(ranked[i])}</div>
              {heroOf(ranked[i].skin) && <HeroArt hero={heroOf(ranked[i].skin)} className="w-14 h-14 mx-auto" />}
              {ranked[i].title && <div className="text-[10px] text-gold truncate">« {ranked[i].title} »</div>}
              <div className="text-[10px] text-slate-400">Level {ranked[i].level}</div>
              <div className="text-xs font-bold text-gold">{ranked[i].weekXP} XP</div>
            </div>
          ))}
        </div>
        <ol className="space-y-2" start={4} aria-label="Other ranks">
          {ranked.slice(3).map((p, i) => (
            <li key={p.id} className="ar-up ui-panel flex items-center gap-3 rounded-2xl px-3 py-2.5" style={{ ...delay(i + 3), ...(p.id === 'me' && { borderColor: 'rgb(var(--accent))' }), ...frameStyle(p.frame) }}>
              <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center font-display font-bold text-slate-200">{i + 4}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-white truncate">{label(p)}</div>
                <div className="text-[10px] text-slate-400">{p.title ? `« ${p.title} » · ` : ''}Level {p.level}</div>
              </div>
              <span className="text-xs font-bold text-gold">{p.weekXP} XP</span>
            </li>
          ))}
        </ol>
        {picked === mine && <p className="text-center text-xs text-slate-300">{myRank === 1 ? 'You lead your stage. Defend it!' : `${ranked[myRank - 2].weekXP - me.weekXP + 1} XP more to move up.`}</p>}
      </section>
    </div>
  );
}
