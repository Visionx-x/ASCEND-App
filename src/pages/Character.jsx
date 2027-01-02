import { useEffect, useRef, useState } from 'react';
import Warrior, { FORMS } from '../components/Warrior.jsx';
import { HeroArt, heroOf } from './items.jsx';
import { TIERS, TITLES } from '../lib/constants.js';
import { ACHIEVEMENTS, levelOf } from '../lib/game.js';

const RARITY = { Emerald: '#22e66b', Purple: '#a56bff', Gold: '#ffc83d', Silver: '#b9c6de' };
const heading = 'text-xs tracking-[0.15em] uppercase text-slate-400 mb-2';

const Lock = () => (
  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v10H5zM12 15v2" /></svg>
);

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const CSS = `
.cx-track{display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:18px 0;overscroll-behavior-x:contain}
.cx-track::-webkit-scrollbar{display:none}
.cx-slide{flex:0 0 70%;scroll-snap-align:center;scroll-snap-stop:always;perspective:900px}
.cx-tilt{transform:rotateY(calc(var(--d,0) * -14deg)) scale(calc(1 - var(--a,0) * .1));opacity:calc(1 - var(--a,0) * .35);transform-style:preserve-3d}
.cx-slide.on .cx-tilt{filter:drop-shadow(0 0 14px var(--c))}
.cx-cut{clip-path:polygon(22px 0,100% 0,100% calc(100% - 22px),calc(100% - 22px) 100%,0 100%,0 22px)}
.cx-card{position:relative;padding:2px;background:linear-gradient(160deg,var(--c),#ffffff1f 35%,#ffffff12 65%,var(--c));animation:cxDeal .6s cubic-bezier(.2,.9,.3,1.2) both}
.cx-face{position:relative;height:340px;overflow:hidden;background:linear-gradient(180deg,#0b1226,#05080f)}
.cx-art{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.cx-art>*{width:100%;height:100%}
.cx-beam{position:absolute;bottom:0;width:2px;height:70px;background:linear-gradient(transparent,var(--c),transparent);opacity:0}
.cx-slide.on .cx-beam{animation:cxBeam 2.4s ease-in infinite}
.cx-holo{position:absolute;inset:-20% -60%;background:linear-gradient(105deg,transparent 42%,#ffffff1a 48%,#ffffff0d 51%,transparent 58%);mix-blend-mode:screen;translate:-70% 0;pointer-events:none}
.cx-slide.on .cx-holo{animation:cxHolo 3.6s ease-in-out infinite}
.cx-plate{position:absolute;left:0;right:0;bottom:0;padding:34px 16px 12px;background:linear-gradient(transparent,#03050be6 70%);text-align:left}
.cx-seg{flex:1;height:34px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#64748b;background:#ffffff0f;clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);transition:transform .25s,background .25s}
.cx-seg.got{color:#fff;background:linear-gradient(180deg,var(--c),#101624)}
.cx-seg.on{transform:translateY(-4px);background:var(--c);color:#05080f}
.cs-info{animation:csUp .35s ease-out both}
@keyframes cxDeal{from{opacity:0;transform:translateY(30px) rotateX(-25deg)}}
@keyframes cxBeam{20%{opacity:.9}to{transform:translateY(-330px);opacity:0}}
@keyframes cxHolo{0%,45%{translate:-70% 0}85%,100%{translate:70% 0}}
@keyframes csUp{from{opacity:0;transform:translateY(10px)}}
.reduced-motion .cx-card,.reduced-motion .cx-beam,.reduced-motion .cx-holo,.reduced-motion .cs-info{animation:none!important}
.reduced-motion .cx-tilt{transform:none}
@media (prefers-reduced-motion:reduce){.cx-card,.cx-beam,.cx-holo,.cs-info{animation:none!important}.cx-tilt{transform:none}.cx-seg{transition:none}}
`;

export default function Character({ state, onTitle }) {
  const level = levelOf(state);
  const current = Math.max(0, TIERS.filter((t) => level >= t.minLevel).length - 1);
  const [index, setIndex] = useState(current);
  const track = useRef(null);
  const slides = useRef([]);
  const tier = TIERS[index];
  const form = FORMS[index] ?? FORMS[FORMS.length - 1];
  const locked = level < tier.minLevel;
  const left = tier.minLevel - level;

  const centerOf = (el) => el.offsetLeft + el.offsetWidth / 2;
  const goTo = (i, behavior = state.settings.reducedMotion ? 'auto' : 'smooth') => {
    const box = track.current;
    box.scrollTo({ left: centerOf(slides.current[i]) - box.clientWidth / 2, behavior });
  };

  // tilt each card by how far it is from the middle
  const tilt = () => {
    const box = track.current;
    const mid = box.scrollLeft + box.clientWidth / 2;
    slides.current.slice(0, TIERS.length).forEach((el) => {
      const d = Math.max(-1, Math.min(1, (centerOf(el) - mid) / el.offsetWidth));
      el.style.setProperty('--d', d);
      el.style.setProperty('--a', Math.abs(d));
    });
  };

  useEffect(() => { goTo(current, 'auto'); tilt(); }, []);

  const onScroll = () => {
    tilt();
    const mid = track.current.scrollLeft + track.current.clientWidth / 2;
    const gaps = slides.current.slice(0, TIERS.length).map((el) => Math.abs(centerOf(el) - mid));
    setIndex(gaps.indexOf(Math.min(...gaps)));
  };

  return (
    <div className="ui-app view-enter space-y-4">
      <style>{CSS}</style>

      <section>
        <div ref={track} onScroll={onScroll} onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()} className="cx-track relative">
          <div className="shrink-0" style={{ flexBasis: 'calc(15% - 6px)' }} />
          {TIERS.map((t, i) => {
            const color = FORMS[i]?.main ?? t.color;
            const shut = level < t.minLevel;
            return (
              <div key={t.tier} ref={(el) => { slides.current[i] = el; }} onClick={() => goTo(i)} className={`cx-slide ${i === index ? 'on' : ''}`} style={{ '--c': color }}>
                <div className="cx-tilt">
                  <div className="cx-card cx-cut">
                    <div className={`cx-face cx-cut`}>
                      {[14, 27, 73, 88].map((x, n) => <i key={x} className="cx-beam" style={{ left: `${x}%`, animationDelay: `${n * 0.6}s` }} />)}
                      {/* only the visible card and its neighbours draw a warrior, to keep the phone smooth */}
                      <div className="cx-art">
                        {i === current && heroOf(state.skin)
                          ? <HeroArt hero={heroOf(state.skin)} className="w-full h-full" />
                          : Math.abs(i - index) <= 1 && <Warrior state={state} previewLevel={i === current ? undefined : t.minLevel} bare />}
                      </div>
                      <div className="cx-holo" />
                      <span className="absolute left-6 top-3 drop-shadow font-display text-lg font-bold" style={{ color }}>{ROMAN[i] || i + 1}</span>
                      <span className="absolute right-3 top-3.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white">
                        {shut && <Lock />}{shut ? 'Locked' : i === current ? 'Active' : 'Unlocked'}
                      </span>
                      <div className="cx-plate">
                        <div className="font-display text-2xl font-bold text-white uppercase truncate">{t.name}</div>
                        <div className="text-[11px] font-bold tracking-[0.2em] uppercase" style={{ color }}>Level {t.minLevel}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="shrink-0" style={{ flexBasis: 'calc(15% - 6px)' }} />
        </div>

        {/* evolution path */}
        <div className="flex gap-0.5 pt-1">
          {TIERS.map((t, i) => (
            <button key={t.tier} onClick={() => goTo(i)} aria-label={`Show ${t.name}`} aria-pressed={i === index} style={{ '--c': FORMS[i]?.main ?? t.color }}
              className={`cx-seg ${level >= t.minLevel ? 'got' : ''} ${i === index ? 'on' : ''}`}>
              {level >= t.minLevel ? ROMAN[i] || i + 1 : <Lock />}
            </button>
          ))}
        </div>

        <div key={index} className="cs-info ui-panel rounded-3xl mt-2 text-center p-4">
          <div className="font-display text-2xl font-bold text-white">{tier.name}</div>
          <div className="text-xs font-bold" style={{ color: form.main }}>
            {locked ? `${left} ${left === 1 ? 'level' : 'levels'} to unlock` : index === current ? 'Your form now' : 'Unlocked'}
          </div>
          <p className="text-xs text-slate-300 mt-1">{form.power}</p>
          {locked && (
            <div className="h-1.5 mt-2 mx-auto max-w-[220px] rounded-full bg-white/10 overflow-hidden">
              <div className="h-full" style={{ width: `${(level / tier.minLevel) * 100}%`, background: form.main }} />
            </div>
          )}
          {index !== current && <button onClick={() => goTo(current)} className="mt-2 text-xs text-slate-400 underline">Back to my character</button>}
        </div>
      </section>

      <section>
        <h3 className={heading}>Equipped title</h3>
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          {TITLES.map((t) => (
            <button key={t} onClick={() => onTitle(t)} className={`shrink-0 px-3 py-2 rounded-full text-xs font-display ${state.activeTitle === t ? 'ui-go font-bold' : 'ui-panel text-slate-300'}`}>{t}</button>
          ))}
        </div>
      </section>

      <section>
        <h3 className={heading}>Achievements</h3>
        <div className="grid grid-cols-2 gap-2.5">
          {ACHIEVEMENTS.map((a) => {
            const got = state.unlocked.includes(a.id);
            const color = RARITY[a.rarity];
            const value = Math.min(a.value(state), a.goal);
            return (
              <div key={a.id} className="ui-panel rounded-2xl p-3" style={got ? { borderColor: color, boxShadow: `0 0 16px ${color}44` } : undefined}>
                <div className="text-[11px]" style={{ color }}>{got ? `✓ ${a.rarity}` : `${value} / ${a.goal}`}</div>
                <div className="font-display text-sm font-bold text-white mt-0.5">{a.title}</div>
                <div className="text-[11px] text-slate-400 mt-1 leading-snug">{a.desc}</div>
                <div className="h-1 mt-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full" style={{ width: `${got ? 100 : (value / a.goal) * 100}%`, background: color }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
