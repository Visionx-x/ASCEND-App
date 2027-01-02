import { FrameArt } from './Frame.jsx';
import './home/home.css';
import { useEffect, useRef, useState } from 'react';
import Warrior from './Warrior.jsx';
import { HeroArt, frameStyle, heroOf } from '../pages/items.jsx';
import { ACHIEVEMENTS, levelOf, streakOf } from '../lib/game.js';

const ICONS = {
  crown: 'M3 18h18M4 15L3 6l5 4 4-6 4 6 5-4-1 9z',
  level: 'M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5zM8 13l4-4 4 4M8 17l4-4 4 4',
  streak: 'M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 1.5-4.5 3-6 0 2 1 3 2 3 2 0 0-5 1-9z',
  trophy: 'M7 3h10v6a5 5 0 01-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8M10 18h4',
};
const Symbol = ({ name }) => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 4px #fff9)' }}>
    <path d={ICONS[name]} />
  </svg>
);

const COLORS = ['#f2b63d', '#a174ff', '#3896ff', '#ff4d6d', '#34d399', '#22d3ee'];

export default function ProfileOrbit({ state, onPatch }) {
  const owned = (state.owned || []).filter((id) => id.startsWith('title:')).map((id) => id.slice(6));
  const titles = [...new Set([state.activeTitle, ...owned].filter(Boolean))];
  const trophies = ACHIEVEMENTS.filter((a) => state.unlocked.includes(a.id));
  const name = state.name || 'WARRIOR';
  const bubbles = [
    ...titles.slice(-3).map((t) => ({ key: t, icon: 'crown', text: t, title: t, info: t === state.activeTitle ? `${t} is your title now.` : `Title: ${t}` })),
    { key: 'level', icon: 'level', text: `Lv ${levelOf(state)}`, info: `${state.totalXP.toLocaleString()} XP earned so far.` },
    { key: 'streak', icon: 'streak', text: `${streakOf(state)} days`, info: `${streakOf(state)} days in a row.` },
    { key: 'trophy', icon: 'trophy', text: `${trophies.length} won`, info: trophies.length ? `Latest: ${trophies.at(-1).title}` : 'Finish missions to win trophies.' },
  ];
  const [picked, setPicked] = useState(null);
  const nodes = useRef([]);
  const motion = useRef({ angle: 0, speed: 0.004, x: null, moved: 0 });
  const chosen = bubbles.find((b) => b.key === picked);

  useEffect(() => {
    const still = state.settings.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    const draw = () => {
      const m = motion.current;
      if (m.x === null) {
        m.speed += ((still ? 0 : 0.004) - m.speed) * 0.04; // ease back after a flick
        m.angle += m.speed;
      }
      bubbles.forEach((_, i) => {
        const el = nodes.current[i];
        if (!el) return;
        const a = m.angle + (i / bubbles.length) * Math.PI * 2;
        const depth = Math.sin(a); // front of the ring is bigger and in front
        el.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * 112}px, ${depth * 72}px) scale(${0.92 + depth * 0.16})`;
        el.style.zIndex = depth > 0 ? 3 : 1;
        el.style.opacity = 0.8 + depth * 0.2;
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [bubbles.length, state.settings.reducedMotion]);

  const down = (e) => { Object.assign(motion.current, { x: e.clientX, moved: 0, speed: 0 }); };
  const move = (e) => {
    const m = motion.current;
    if (m.x === null) return;
    const dx = e.clientX - m.x;
    m.x = e.clientX;
    m.moved += Math.abs(dx);
    m.speed = dx * 0.01;
    m.angle += m.speed;
  };
  const up = () => { motion.current.x = null; };
  const tap = (b) => {
    if (motion.current.moved > 8) return; // it was a swipe
    setPicked(b.key);
    if (b.title) onPatch({ activeTitle: b.title });
  };

  return (
    <div className="text-center">
      <div className="relative h-64 select-none" style={{ touchAction: 'pan-y' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}
        onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
        <div className="absolute left-1/2 top-1/2 w-32 h-32 -translate-x-1/2 -translate-y-1/2 rounded-full overflow-hidden flex items-center justify-center bg-black/60" style={{ zIndex: 2, border: '3px solid rgb(var(--accent))', boxShadow: '0 0 34px rgb(var(--accent) / .7)', ...frameStyle(state.frame) }}>
          {heroOf(state.skin) ? <HeroArt hero={heroOf(state.skin)} className="w-full h-full" /> : <Warrior state={state} bare />}
        </div>
        <div className="absolute left-1/2 top-1/2 w-32 h-32 -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ zIndex: 2 }}><FrameArt id={state.frame} /></div>
        {bubbles.map((b, i) => {
          const c = COLORS[i % COLORS.length];
          return (
            <button key={b.key} ref={(el) => { nodes.current[i] = el; }} onClick={() => tap(b)} aria-label={b.info}
              className="wob absolute left-1/2 top-1/2 flex flex-col items-center justify-center gap-0.5 text-white overflow-hidden"
              style={{ width: 72, height: 72, minWidth: 72, minHeight: 72, padding: 6, borderRadius: '50%', background: `radial-gradient(circle at 50% 55%, transparent 45%, ${c}55 72%, ${c}cc 100%), ${c}1f`, border: '1px solid #ffffff59', boxShadow: `0 0 18px ${c}99, inset -6px -8px 14px ${c}99, inset 5px 6px 12px #ffffff40`, willChange: 'transform' }}>
              <span aria-hidden="true" className="absolute" style={{ left: 12, top: 7, width: 24, height: 12, borderRadius: '50%', background: 'linear-gradient(#ffffffd9, #ffffff0d)', transform: 'rotate(-28deg)' }} />
              <span aria-hidden="true" className="absolute" style={{ right: 13, bottom: 10, width: 6, height: 6, borderRadius: '50%', background: '#ffffffa6' }} />
              <Symbol name={b.icon} />
              <span className="text-[9px] font-bold leading-tight line-clamp-2 break-words">{b.text}</span>
            </button>
          );
        })}
      </div>
      <div className="font-display text-2xl font-bold text-white break-words">{name}</div>
      <div className="text-xs font-bold" style={{ color: 'rgb(var(--accent))' }}>{state.activeTitle}</div>
      {state.motto && <div className="text-xs italic text-slate-300 mt-1 break-words">“{state.motto}”</div>}
      <div role="status" className="text-xs text-slate-400 mt-2 min-h-4">{chosen ? chosen.info : 'Swipe to spin. Tap a bubble.'}</div>
    </div>
  );
}
