import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Warrior from './Warrior.jsx';
import { TIER_DAMAGE, tierIndexOf } from '../lib/game.js';

const STYLES = ['QUICK PUNCH', 'KATANA SLASH', 'STORM LIGHTNING', 'ROYAL BLADE', 'TITAN SMASH', 'LEGEND BEAM'];
const COLORS = ['#CBD5E1', '#00FF9C', '#22D3EE', '#FBBF24', '#FF4D4D', '#00FF9C'];

const CSS = `
.bb-dash{animation:bbDash 1.6s ease-in-out both}
.bb-hurt{animation:bbHurt .5s .55s ease-in-out 2}
.bb-slash{animation:bbSlash .45s .55s ease-out both}
.bb-num{animation:bbNum 1s .6s ease-out both}
.bb-idle{animation:bbIdle 3s ease-in-out infinite}
.bb-punch{animation:bbPunch .3s .4s ease-out 3 both;transform-origin:center}
.bb-bolt{animation:bbBolt .25s .45s steps(2) 4 both}
.bb-drop{animation:bbDrop .5s .4s cubic-bezier(.6,0,1,.6) both}
.bb-wave{animation:bbWave .7s .75s ease-out both;transform-origin:60px 100px}
.bb-quake{animation:bbQuake .09s .75s linear 8}
.bb-beam{animation:bbBeam 1s .45s ease-out both;transform-origin:left center}
@keyframes bbPunch{from{opacity:0;transform:scale(.3)}50%{opacity:1}to{opacity:0;transform:scale(1.3)}}
@keyframes bbBolt{from{opacity:0}50%{opacity:1}to{opacity:0}}
@keyframes bbDrop{from{opacity:0;transform:translateY(-220px)}20%{opacity:1}to{opacity:1;transform:translateY(0)}}
@keyframes bbWave{from{opacity:1;transform:scale(.2)}to{opacity:0;transform:scale(2)}}
@keyframes bbQuake{25%{translate:-9px 5px}75%{translate:9px -5px}}
@keyframes bbBeam{from{opacity:0;transform:scaleX(0)}25%{opacity:1;transform:scaleX(1)}80%{opacity:1}to{opacity:0}}
@keyframes bbDash{35%,55%{transform:translateX(34px) scale(1.08)}}
@keyframes bbHurt{25%{transform:translateX(10px) rotate(4deg);filter:brightness(2.5)}75%{transform:translateX(-8px) rotate(-3deg)}}
@keyframes bbSlash{from{stroke-dashoffset:220;opacity:1}60%{stroke-dashoffset:0;opacity:1}to{stroke-dashoffset:0;opacity:0}}
@keyframes bbNum{from{opacity:0;transform:translateY(20px) scale(.4)}30%{opacity:1;transform:translateY(0) scale(1.3)}to{opacity:0;transform:translateY(-60px) scale(1)}}
@keyframes bbIdle{50%{translate:0 -6px}}
@media (prefers-reduced-motion:reduce){[class*="bb-"]{animation:none!important}}
`;

/* One attack effect for each warrior */
function Attack({ tier, color }) {
  const line = { fill: 'none', stroke: color, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full overflow-visible" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
      {tier === 0 && [[40, 45], [78, 62], [56, 84]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><path className="bb-punch" style={{ animationDelay: `${0.4 + i * 0.22}s` }} d="M0-22L6-7 21-11 11 1 22 12 6 9 2 23-5 9-20 14-11 1-21-10-6-8z" fill={color} /></g>
      ))}
      {tier === 1 && <path className="bb-slash" d="M6 108Q60 84 114 10M16 20Q66 62 110 112" {...line} strokeWidth="6" strokeDasharray="220" />}
      {tier === 2 && ['M34-40L20 20h18L24 72', 'M66-50L52 10h20L46 100', 'M98-40L82 16h18L84 70'].map((d, i) => (
        <path key={d} className="bb-bolt" style={{ animationDelay: `${0.45 + i * 0.12}s` }} d={d} {...line} strokeWidth="5" />
      ))}
      {tier === 3 && (
        <g className="bb-drop">
          <path d="M52-20h16v96l-8 16-8-16z" fill="#FDF6D8" stroke={color} strokeWidth="3" />
          <path d="M34-22h52M60-24v-26" {...line} strokeWidth="9" />
        </g>
      )}
      {tier === 4 && (<>
        <g className="bb-drop">
          <path d="M60-70V30" stroke="#6B4423" strokeWidth="10" />
          <path d="M22 22h76l8 14v26l-8 12H22l-8-12V36z" fill="#2A2F36" stroke={color} strokeWidth="4" />
        </g>
        <ellipse className="bb-wave" cx="60" cy="100" rx="55" ry="16" {...line} strokeWidth="6" />
      </>)}
      {tier === 5 && (
        <g className="bb-beam">
          <path d="M-90 44L130 20v80L-90 76z" fill={color} opacity=".55" />
          <path d="M-90 56L130 44v32L-90 66z" fill="#fff" />
          <circle cx="66" cy="60" r="34" {...line} strokeWidth="4" stroke="#D4AF37" />
        </g>
      )}
    </svg>
  );
}

export function Monster({ dead, className }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Boss monster" style={{ filter: dead ? 'grayscale(1) brightness(.6)' : 'drop-shadow(0 0 14px rgba(239,68,68,.6))' }}>
      <path d="M26 44Q4 34 8 6q14 22 34 22M94 44q22-10 18-38-14 22-34 22" fill="#D6C7B0" />
      <path d="M60 22c30 0 46 22 46 48 0 22-10 40-20 44l-8-10-9 12-9-10-9 10-9-12-8 10c-10-4-20-22-20-44 0-26 16-48 46-48z" fill="#4C1220" stroke="#EF4444" strokeWidth="2.5" />
      {dead
        ? <path d="M34 52l14 14M48 52L34 66M72 52l14 14M86 52L72 66" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        : <path d="M32 52l22 10-4 8-16-4zM88 52L66 62l4 8 16-4z" fill="#FBBF24" />}
      <path d="M38 84l8-5 7 8 7-8 7 8 7-8 8 5-8 12H46z" fill="#12060A" stroke="#EF4444" />
    </svg>
  );
}

/* Boss card. When hp goes down, the warrior attacks on screen. */
export default function BossBattle({ state, name, hp, max }) {
  const left = Math.max(0, hp);
  const tier = tierIndexOf(state);
  const boost = Math.round((TIER_DAMAGE[tier] - 1) * 100);
  const before = useRef({ name, hp: left });
  const [hit, setHit] = useState(null);

  useEffect(() => {
    const old = before.current;
    before.current = { name, hp: left };
    if (old.name === name && left < old.hp) setHit({ damage: old.hp - left, id: Date.now() });
  }, [name, left]);

  useEffect(() => {
    if (!hit) return undefined;
    const timer = setTimeout(() => setHit(null), left ? 1700 : 2600);
    return () => clearTimeout(timer);
  }, [hit, left]);

  const bar = (
    <div className="h-3 rounded-full bg-white/10 overflow-hidden">
      <div className="h-full bg-red-500 transition-all duration-700" style={{ width: `${Math.min(100, (left / max) * 100)}%`, boxShadow: '0 0 12px #EF4444' }} />
    </div>
  );

  return (
    <section className="glass-card rounded-2xl p-4">
      <style>{CSS}</style>
      <div className="flex items-center gap-3">
        <Monster dead={!left} className="bb-idle w-16 h-16 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex justify-between gap-2 mb-1.5">
            <span className="font-display font-bold tracking-wider text-white truncate">{name}</span>
            <span className="text-xs font-grotesk text-red-300 shrink-0">{left ? `${left} / ${max} HP` : '☠ DEFEATED'}</span>
          </div>
          {bar}
          <p className="text-[11px] text-slate-400 mt-1.5">Weekly boss · {STYLES[tier]}{boost > 0 ? ` · +${boost}% damage` : ''}</p>
        </div>
      </div>

      {hit && createPortal(
        <div key={hit.id} onClick={() => setHit(null)} role="status" className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4">
          <div className={`w-full max-w-sm ${tier === 4 ? 'bb-quake' : ''}`}>
            <div className="text-center font-display text-xl font-bold tracking-[0.25em] mb-6" style={{ color: COLORS[tier], textShadow: `0 0 16px ${COLORS[tier]}` }}>{STYLES[tier]}</div>
            <div className="flex items-center justify-between">
              <div className={`${tier < 2 ? 'bb-dash' : ''} w-1/2`}><Warrior state={state} bare /></div>
              <div className="relative w-1/2">
                <div className="bb-hurt"><Monster dead={!left} className="w-full" /></div>
                <Attack tier={tier} color={COLORS[tier]} />
                <div className="bb-num absolute inset-x-0 top-1/4 text-center font-display text-5xl font-bold text-gold" style={{ textShadow: '0 0 18px #000' }}>-{hit.damage}</div>
              </div>
            </div>
            {boost > 0 && <div className="text-center text-xs font-display tracking-widest text-gold mt-3">WARRIOR BONUS +{boost}%</div>}
            <div className="text-center font-display text-2xl font-bold tracking-widest text-white mt-6 mb-3">{left ? name : 'BOSS DEFEATED! 🏆'}</div>
            {bar}
            <div className="text-center text-xs text-slate-400 mt-2">{left} / {max} HP · tap to skip</div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}