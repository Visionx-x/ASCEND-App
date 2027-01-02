import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CATALOG } from '../pages/items.jsx';
import './titles.css';

// drawn symbols (24x24)
const SYMBOL = {
  owl: 'M5 5l3 3h8l3-3v9a7 7 0 01-14 0zM9.500 11a1.500 1.500 0 100 .1M14.500 11a1.500 1.500 0 100 .1M11 15l1 2 1-2',
  anvil: 'M3 7h13c0 3 2 4 5 4-1 2-4 3-7 3l1 4H8l1-4c-3 0-6-3-6-7zM6 21h12',
  skull: 'M12 3a8 8 0 00-5 14v3h10v-3a8 8 0 00-5-14zM9 11h.01M15 11h.01M11 20v-2M13 20v-2',
  gem: 'M7 3h10l4 6-9 12L3 9zM3 9h18M8.500 9L12 21l3.500-12L12 3z',
  crown: 'M3 18h18M4 15L3 6l5 4 4-6 4 6 5-4-1 9z',
  phoenix: 'M12 2l2.500 6.500L22 9l-5.500 4.500L18.500 21 12 17l-6.500 4 2-7.500L2 9l7.500-.5z',
  blade: 'M19 3h2v2L9 17l-2-2zM5 13l6 6M3 21l4-4',
};
const LOOK = {
  'night owl': { symbol: 'owl', a: '#7cc4ff', b: '#2447c9' },
  'iron will': { symbol: 'anvil', a: '#d6e2f0', b: '#3f6a9c' },
  'boss slayer': { symbol: 'skull', a: '#d7a6ff', b: '#6b22c9' },
  unbreakable: { symbol: 'gem', a: '#9ffcff', b: '#8a3dff' },
  'shadow monarch': { symbol: 'crown', a: '#c9a2ff', b: '#3b0f86' },
  'the chosen one': { symbol: 'phoenix', a: '#ffe27a', b: '#ff2d55' },
};
const TIER = { Common: 1, Rare: 2, Epic: 3, Legendary: 4, Mythic: 5 };
const BY_RARITY = {
  Common: { symbol: 'blade', a: '#c7d2e3', b: '#56657f' },
  Rare: { symbol: 'blade', a: '#8fd0ff', b: '#1d5fd6' },
  Epic: { symbol: 'gem', a: '#d2b0ff', b: '#6a2bd9' },
  Legendary: { symbol: 'crown', a: '#ffe58a', b: '#d97a00' },
  Mythic: { symbol: 'phoenix', a: '#ffb0a0', b: '#d6003c' },
};

const allTitles = () => CATALOG.Titles.filter((t) => !t.hidden);
function styleOf(name = '') {
  const item = CATALOG.Titles.find((t) => t.value.toLowerCase() === name.toLowerCase());
  const rarity = BY_RARITY[item?.rarity] ? item.rarity : 'Common';
  return { ...(LOOK[name.toLowerCase()] || BY_RARITY[rarity]), rarity, tier: TIER[rarity], price: item?.price };
}

function Wing({ id, feathers }) {
  return Array.from({ length: feathers }, (_, i) => (
    <path key={i} className="tt-feather" style={{ animationDelay: `${i * 0.09}s` }} fill={`url(#${id})`} stroke="#fff" strokeOpacity=".5" strokeWidth=".7"
      d={`M88 ${62 + i * 9}Q${60 - i * 2} ${28 + i * 13} ${6 + i * 11} ${14 + i * 19}Q${42 + i * 7} ${50 + i * 14} ${86} ${74 + i * 9}Z`} />
  ));
}

export function Emblem({ name, className }) {
  const s = styleOf(name);
  const id = `tt-${name.replace(/[^a-z0-9]/gi, '') || 'x'}`;
  const feathers = s.tier === 1 ? 2 : Math.min(5, s.tier + 1);
  return (
    <svg viewBox="0 -14 200 154" className={`${className} overflow-visible`} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor={s.a} /><stop offset="1" stopColor={s.b} /></linearGradient>
      </defs>
      {s.tier >= 5 && <g className="tt-halo"><circle cx="100" cy="70" r="62" fill="none" stroke={s.a} strokeWidth="2" strokeDasharray="3 11" /><circle cx="100" cy="70" r="70" fill="none" stroke={s.b} strokeWidth="5" strokeDasharray="34 40" /></g>}
      <Wing id={id} feathers={feathers} />
      <g transform="translate(200 0) scale(-1 1)"><Wing id={id} feathers={feathers} /></g>
      <path d="M100 30L134 50V90L100 116L66 90V50Z" fill="#0b0f1f" stroke={`url(#${id})`} strokeWidth="6" strokeLinejoin="round" />
      <path d={SYMBOL[s.symbol]} transform="translate(76 47) scale(2)" fill="none" stroke={`url(#${id})`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      {s.tier >= 4 && <path d="M74 28L70 2L87 15L100-8L113 15L130 2L126 28Z" fill={`url(#${id})`} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />}
      {s.tier >= 3 && <path d="M100 112l9 12-9 13-9-13z" fill={`url(#${id})`} stroke="#fff" strokeWidth="1" />}
    </svg>
  );
}

// the name plate, usable anywhere
export function TitleBadge({ name, small }) {
  if (!name) return null;
  const s = styleOf(name);
  return (
    <span className={`tt-plate ${small ? 'tt-small' : ''}`} style={{ '--a': s.a, '--b': s.b }}>
      <span className="tt-text font-display">{name}</span>
    </span>
  );
}

// 3D room: drag to turn it
function Room({ name, still, tall }) {
  const s = styleOf(name);
  const box = useRef(null);
  const from = useRef(null);
  const turn = (x, y) => { box.current.style.setProperty('--ry', `${x}deg`); box.current.style.setProperty('--rx', `${y}deg`); };
  const move = (e) => {
    if (!from.current || still) return;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    turn(clamp((e.clientX - from.current.x) / 5, 22), clamp((from.current.y - e.clientY) / 9, 10));
  };
  const end = () => { from.current = null; box.current.classList.remove('tt-held'); turn(0, 0); };
  return (
    <div ref={box} className={`tt-view ${tall ? 'tt-tall' : ''} ${still ? 'tt-still' : ''}`} style={{ '--a': s.a, '--b': s.b }}
      onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY }; box.current.classList.add('tt-held'); e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={move} onPointerUp={end} onPointerCancel={end}
      onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
      <div className="tt-sway">
        <div className="tt-room">
          <div className="tt-wall tt-back" />
          <div className="tt-wall tt-side tt-l" />
          <div className="tt-wall tt-side tt-r" />
          <div className="tt-floor"><i /><i /><i /></div>
          {[18, 50, 82].map((x, i) => <span key={x} className="tt-beam" style={{ left: `${x}%`, animationDelay: `${i * 0.8}s` }} />)}
          {Array.from({ length: 10 }, (_, i) => <span key={i} className="tt-shard" style={{ left: `${6 + i * 9.5}%`, animationDelay: `${(i * 7) % 10 * 0.35}s` }} />)}
          <div className="tt-hero" key={name}><Emblem name={name} className="tt-emblem" /></div>
          <div className="tt-front" key={`${name}-plate`}><TitleBadge name={name} /></div>
        </div>
      </div>
    </div>
  );
}

export function Gallery({ start, still, onClose, action }) {
  const titles = allTitles().map((t) => t.value);
  const names = titles.some((n) => n.toLowerCase() === start.toLowerCase()) ? titles : [start, ...titles];
  const [i, setI] = useState(Math.max(0, names.findIndex((n) => n.toLowerCase() === start.toLowerCase())));
  const name = names[i];
  const s = styleOf(name);
  const step = (d) => setI((i + d + names.length) % names.length);
  const mine = name.toLowerCase() === start.toLowerCase();
  return createPortal(
    <div role="dialog" aria-label="Title room" className="tt-screen" style={{ '--a': s.a, '--b': s.b }} onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold text-white">Title Room</h2>
        <button onClick={onClose} className="rounded-full bg-white/10 px-4 py-1.5 text-xs text-slate-200">Close</button>
      </div>
      <Room name={name} still={still} tall />
      <div className="text-center">
        <div className="text-xs font-bold tracking-[0.3em] uppercase" style={{ color: s.a }}>{s.rarity}</div>
        <div className="text-xs text-slate-400 mt-1">{mine && !action ? 'Your equipped title' : s.price ? `${s.price} coins in the Item Shop` : 'Free title'}</div>
      </div>
      {action?.(name)}
      <div className="flex items-center gap-2">
        <button onClick={() => step(-1)} aria-label="Previous title" className="tt-arrow">‹</button>
        <div className="flex-1 flex gap-2 overflow-x-auto py-1" style={{ scrollbarWidth: 'none' }}>
          {names.map((n, x) => (
            <button key={n} onClick={() => setI(x)} aria-label={n} aria-pressed={x === i} className={`tt-thumb ${x === i ? 'tt-on' : ''}`} style={{ '--a': styleOf(n).a }}>
              <Emblem name={n} className="w-full" />
            </button>
          ))}
        </div>
        <button onClick={() => step(1)} aria-label="Next title" className="tt-arrow">›</button>
      </div>
    </div>,
    document.body,
  );
}

// shown on the Profile page
export function TitleShowcase({ title, still }) {
  const [open, setOpen] = useState(false);
  if (!title) return null;
  return (
    <section className="mb-4">
      <Room name={title} still={still} />
      <button onClick={() => setOpen(true)} className="ui-panel w-full rounded-2xl py-2.5 mt-2 text-sm font-bold text-white">Enter Title Room</button>
      {open && <Gallery start={title} still={still} onClose={() => setOpen(false)} />}
    </section>
  );
}
