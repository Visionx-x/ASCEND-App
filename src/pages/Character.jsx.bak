import Icon from '../components/Icon.jsx';
import { useEffect, useRef, useState } from 'react';
import Warrior, { FORMS } from '../components/Warrior.jsx';
import { HeroArt, heroOf } from './items.jsx';
import { TIERS, TITLES } from '../lib/constants.js';
import { ACHIEVEMENTS, levelOf } from '../lib/game.js';

const RARITY = { Emerald: '#22e66b', Purple: '#a56bff', Gold: '#ffc83d', Silver: '#b9c6de' };
const heading = 'text-xs tracking-[0.15em] uppercase text-slate-400 mb-2';

const CSS = `
.cs-track{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:14px 0;overscroll-behavior-x:contain}
.cs-track::-webkit-scrollbar{display:none}
.cs-slide{position:relative;flex:0 0 64%;scroll-snap-align:center;scroll-snap-stop:always;border-radius:26px;padding:2px;overflow:hidden;isolation:isolate;background:#ffffff14;transform:scale(.86);opacity:.45;transition:transform .35s cubic-bezier(.2,.9,.3,1.4),opacity .35s}
.cs-slide.on{transform:scale(1);opacity:1}
.cs-slide.on::before{content:'';position:absolute;z-index:-1;left:50%;top:50%;width:180%;aspect-ratio:1;translate:-50% -50%;background:conic-gradient(transparent 0 55%,var(--c) 80%,#fff 88%,transparent);animation:csSpin 3s linear infinite}
@keyframes csSpin{to{rotate:1turn}}
.cs-info{animation:csUp .35s ease-out both}
@keyframes csUp{from{opacity:0;transform:translateY(10px)}}
.reduced-motion .cs-slide::before,.reduced-motion .cs-info{animation:none}
@media (prefers-reduced-motion:reduce){.cs-slide::before,.cs-info{animation:none!important}.cs-slide{transition:none}}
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
  const goTo = (i, behavior = 'smooth') => {
    const box = track.current;
    box.scrollTo({ left: centerOf(slides.current[i]) - box.clientWidth / 2, behavior });
  };

  useEffect(() => { goTo(current, 'auto'); }, []);

  const onScroll = () => {
    const mid = track.current.scrollLeft + track.current.clientWidth / 2;
    const gaps = slides.current.slice(0, TIERS.length).map((el) => Math.abs(centerOf(el) - mid));
    setIndex(gaps.indexOf(Math.min(...gaps)));
  };

  return (
    <div className="ui-app view-enter space-y-4">
      <style>{CSS}</style>

      <section>
        <div ref={track} onScroll={onScroll} onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()} className="cs-track relative">
          <div className="shrink-0" style={{ flexBasis: 'calc(18% - 12px)' }} />
          {TIERS.map((t, i) => {
            const color = FORMS[i]?.main ?? t.color;
            return (
              <div key={t.tier} ref={(el) => { slides.current[i] = el; }} onClick={() => goTo(i)}
                className={`cs-slide ${i === index ? 'on' : ''}`} style={{ '--c': color, boxShadow: i === index ? `0 0 26px ${color}66` : 'none' }}>
                <div className="h-full min-h-[220px] rounded-[24px] p-1.5" style={{ background: `radial-gradient(circle at 50% 0%, ${color}40, #070d20 65%)` }}>
                  {/* only the visible card and its neighbours draw a warrior, to keep the phone smooth */}
                  {i === current && heroOf(state.skin)
                    ? <HeroArt hero={heroOf(state.skin)} className="w-full h-56" />
                    : Math.abs(i - index) <= 1 && <Warrior state={state} previewLevel={i === current ? undefined : t.minLevel} />}
                </div>
                {level < t.minLevel && <div className="absolute right-3 top-3 text-xl"><Icon e="🔒" /></div>}
              </div>
            );
          })}
          <div className="shrink-0" style={{ flexBasis: 'calc(18% - 12px)' }} />
        </div>

        <div className="flex justify-center gap-1">
          {TIERS.map((t, i) => (
            <button key={t.tier} onClick={() => goTo(i)} aria-label={`Show ${t.name}`} aria-pressed={i === index} className="p-1.5">
              <span className="block h-1.5 rounded-full transition-all duration-300" style={{ width: i === index ? 22 : 6, background: i === index ? form.main : '#ffffff40' }} />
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
