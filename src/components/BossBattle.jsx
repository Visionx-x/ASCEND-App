import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Warrior from './Warrior.jsx';
import { TIER_DAMAGE, levelOf, tierIndexOf } from '../lib/game.js';
import { HeroArt, heroOf } from '../pages/items.jsx';

const STYLES = ['FURY COMBO', 'CROSS SLASH', 'STORM LIGHTNING', 'ROYAL BLADE RAIN', 'TITAN SMASH', 'LEGEND BEAM'];
const COLORS = ['#3896FF', '#2DF0A0', '#AF82FF', '#FFC83D', '#FF5A64', '#2DFFAA'];
// how each warrior moves while attacking
const MOVES = ['bb-lunge', 'bb-lunge', 'bb-cast', 'bb-cast', 'bb-leap', 'bb-recoil'];

const CSS = `
.bb-screen{animation:bbIn .2s ease-out both}
.bb-title{animation:bbTitle .45s cubic-bezier(.2,.9,.3,1.5) both}
.bb-aura{animation:bbAura .9s ease-in both}
.bb-lunge{animation:bbLunge 1.3s .35s ease-in-out both}
.bb-cast{animation:bbCast 1.5s .2s ease-in-out both}
.bb-leap{animation:bbLeap 1.1s .25s cubic-bezier(.5,0,.5,1) both}
.bb-recoil{animation:bbRecoil 1.6s .3s ease-in-out both}
.bb-hurt{animation:bbHurt .4s .9s ease-in-out 3}
.bb-slash{animation:bbSlash .5s ease-out both}
.bb-num{animation:bbNum 1.3s 1s cubic-bezier(.2,.9,.3,1.4) both}
.bb-idle{animation:bbIdle 3s ease-in-out infinite}
.bb-pop{animation:bbPop .35s ease-out both;transform-origin:center;transform-box:fill-box}
.bb-bolt{animation:bbBolt .28s steps(2) 4 both}
.bb-drop{animation:bbDrop .45s cubic-bezier(.6,0,1,.6) both}
.bb-wave{animation:bbWave .7s .9s ease-out both;transform-origin:center;transform-box:fill-box}
.bb-beam{animation:bbBeam 1.1s .7s ease-out both;transform-origin:left center}
.bb-flash{animation:bbFlash .4s .9s ease-out both}
.bb-spark{animation:bbSpark .7s .92s ease-out both}
.bb-shake{animation:bbShake .08s .9s linear 6}
.bb-quake{animation:bbShake .09s .8s linear 12}
.bb-drain{animation:bbDrain .9s 1.1s ease-in-out both}
@keyframes bbIn{from{opacity:0}}
@keyframes bbTitle{from{opacity:0;transform:scale(2.2);letter-spacing:.8em}}
@keyframes bbAura{from{opacity:0;transform:scale(1.8)}50%{opacity:.9}to{opacity:0;transform:scale(.4)}}
@keyframes bbLunge{25%{transform:translateX(-16px) scale(.95)}50%,70%{transform:translateX(48px) scale(1.15)}}
@keyframes bbCast{30%,70%{transform:translateY(-18px) scale(1.12);filter:brightness(1.6)}}
@keyframes bbLeap{45%{transform:translate(24px,-70px) scale(1.15)}65%{transform:translate(48px,8px) scale(1.2,.85)}}
@keyframes bbRecoil{25%{transform:scale(.92);filter:brightness(1.8)}40%,75%{transform:translateX(-18px) scale(1.1)}}
@keyframes bbHurt{25%{transform:translateX(18px) rotate(8deg) scale(.92);filter:brightness(3)}75%{transform:translateX(-6px) rotate(-4deg)}}
@keyframes bbSlash{from{stroke-dashoffset:220;opacity:1}60%{stroke-dashoffset:0;opacity:1}to{stroke-dashoffset:0;opacity:0}}
@keyframes bbNum{from{opacity:0;transform:scale(3)}25%{opacity:1;transform:scale(1)}75%{opacity:1}to{opacity:0;transform:translateY(-55px)}}
@keyframes bbIdle{50%{translate:0 -6px}}
@keyframes bbPop{from{opacity:0;transform:scale(.2)}50%{opacity:1}to{opacity:0;transform:scale(1.5)}}
@keyframes bbBolt{from,to{opacity:0}50%{opacity:1}}
@keyframes bbDrop{from{opacity:0;transform:translateY(-240px)}20%,80%{opacity:1}to{opacity:0;transform:translateY(0)}}
@keyframes bbWave{from{opacity:1;transform:scale(.2)}to{opacity:0;transform:scale(2.2)}}
@keyframes bbBeam{from{opacity:0;transform:scaleX(0)}25%{opacity:1;transform:scaleX(1)}75%{opacity:1}to{opacity:0;transform:scaleY(.1)}}
@keyframes bbFlash{from{opacity:0}30%{opacity:.55}to{opacity:0}}
@keyframes bbSpark{from{opacity:1;transform:rotate(var(--a)) translateX(10px)}to{opacity:0;transform:rotate(var(--a)) translateX(110px) scaleX(.2)}}
@keyframes bbShake{25%{translate:-8px 4px}75%{translate:8px -4px}}
@keyframes bbDrain{from{width:var(--from)}}
.reduced-motion [class*="bb-"]{animation:none!important}
.reduced-motion .bb-fx{display:none}
@media (prefers-reduced-motion:reduce){[class*="bb-"]{animation:none!important}.bb-fx{display:none}}
`;

const after = (s) => ({ animationDelay: `${s}s` });

/* One attack effect for each warrior. All of them hit at about 0.9s. */
function Attack({ tier, color }) {
  const line = { fill: 'none', stroke: color, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <svg viewBox="0 0 120 120" className="bb-fx absolute inset-0 w-full h-full overflow-visible" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
      {tier === 0 && [[35, 42], [82, 56], [48, 82], [78, 88], [60, 60]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${i === 4 ? 1.8 : 1})`}>
          <path className="bb-pop" style={after(0.6 + i * 0.13)} d="M0-22L6-7 21-11 11 1 22 12 6 9 2 23-5 9-20 14-11 1-21-10-6-8z" fill={i % 2 ? '#fff' : color} />
        </g>
      ))}
      {tier === 1 && ['M6 108Q60 84 114 10', 'M12 12Q66 62 112 114', 'M60-20Q76 60 60 140'].map((d, i) => (
        <path key={d} className="bb-slash" style={after(0.65 + i * 0.18)} d={d} {...line} strokeWidth={i === 2 ? 11 : 7} strokeDasharray="220" />
      ))}
      {tier === 2 && ['M34-60L20 10h18L24 92', 'M66-70L52 0h20L46 110', 'M98-60L82 6h18L84 90'].map((d, i) => (
        <path key={d} className="bb-bolt" style={after(0.7 + i * 0.12)} d={d} {...line} strokeWidth="6" />
      ))}
      {tier === 3 && [[-38, 0.55], [38, 0.68], [0, 0.82]].map(([x, t]) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <g className="bb-drop" style={after(t)}>
            <path d="M52-10h16v90l-8 18-8-18z" fill="#FDF6D8" stroke={color} strokeWidth="3" />
            <path d="M36-12h48M60-14v-24" {...line} strokeWidth="9" />
          </g>
        </g>
      ))}
      {tier === 4 && (<>
        <g className="bb-drop" style={after(0.55)}>
          <path d="M60-70V30" stroke="#6B4423" strokeWidth="11" />
          <path d="M18 20h84l8 16v28l-8 14H18l-8-14V36z" fill="#2A2F36" stroke={color} strokeWidth="4" />
        </g>
        <path className="bb-slash" style={after(0.95)} d="M60 100L30 112 4 106M60 100l34 14 24-8M60 100l-6 34" {...line} strokeWidth="5" strokeDasharray="220" />
        <ellipse className="bb-wave" style={after(1.1)} cx="60" cy="100" rx="55" ry="16" {...line} strokeWidth="4" />
      </>)}
      {tier === 5 && (
        <g className="bb-beam">
          <path d="M-100 40L140 6v108L-100 80z" fill={color} opacity=".5" />
          <path d="M-100 52L140 36v48L-100 68z" fill="#fff" />
          <circle cx="66" cy="60" r="36" {...line} strokeWidth="5" stroke="#D4AF37" />
          <circle cx="66" cy="60" r="52" {...line} strokeWidth="2" strokeDasharray="10 8" />
        </g>
      )}
      <circle className="bb-wave" cx="60" cy="60" r="40" {...line} strokeWidth="5" />
    </svg>
  );
}

/* Signature move of each shop hero */
function HeroMove({ id, color }) {
  const line = { fill: 'none', stroke: color, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const at = (i, step = 0.1) => ({ animationDelay: `${0.6 + i * step}s` });
  return (
    <svg viewBox="0 0 120 120" className="bb-fx absolute inset-0 w-full h-full overflow-visible" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
      {id === 'ninja' && [10, 32, 54, 76, 98, 44].map((x, i) => (
        <path key={x} className="bb-drop" style={at(i, 0.07)} d={`M${x} 0v70M${x - 8} 58l8 14 8-14`} {...line} strokeWidth="4" />
      ))}
      {id === 'frost' && [8, 34, 60, 86].map((x, i) => (
        <path key={x} className="bb-pop" style={at(i)} d={`M${x} 118l14-${60 + i * 14} 14 ${60 + i * 14}z`} fill={color} stroke="#fff" />
      ))}
      {id === 'samurai' && [20, 42, 64, 86, 50].map((y, i) => (
        <path key={y} className="bb-bolt" style={at(i, 0.09)} d={`M-100 ${y + 20}L110 ${y}`} {...line} strokeWidth="6" />
      ))}
      {id === 'dragon' && [40, 62, 84].map((y, i) => (
        <path key={y} className="bb-slash" style={at(i, 0.16)} d={`M-70 ${y}H120l-22-14M120 ${y}l-22 14`} {...line} strokeWidth="7" strokeDasharray="220" />
      ))}
      {id === 'reaper' && [52, 36, 20].map((r, i) => (
        <g key={r} className="bb-pop" style={at(i, 0.15)}>
          <circle cx="60" cy="60" r={r} {...line} strokeWidth="5" strokeDasharray="9 7" />
          <path d={`M60 60V${60 - r}M60 60h${r / 2}`} {...line} strokeWidth="4" />
        </g>
      ))}
      {id === 'phoenix' && [[30, 36], [86, 48], [44, 84], [82, 90], [60, 58]].map(([x, y], i) => (
        <g key={i} className="bb-drop" style={at(i)}>
          <path d={`M${x - 34} ${y - 60}L${x} ${y}`} {...line} strokeWidth="9" opacity=".6" />
          <circle cx={x} cy={y} r={i === 4 ? 22 : 13} fill={color} stroke="#fff" strokeWidth="3" />
        </g>
      ))}
      <circle className="bb-wave" cx="60" cy="60" r="40" {...line} strokeWidth="5" />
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
  const hero = heroOf(state.skin); // an equipped shop hero fights instead
  const color = hero?.color ?? COLORS[tier];
  const style = hero?.move ?? STYLES[tier];
  const boost = Math.round((TIER_DAMAGE[tier] - 1) * 100);
  const before = useRef({ name, hp: left });
  const [hit, setHit] = useState(null);
  const width = (v) => `${Math.min(100, (v / max) * 100)}%`;

  const pending = useRef(null);
  const wait = useRef(null);
  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => {
    const old = before.current;
    before.current = { name, hp: left };
    if (old.name !== name || left >= old.hp) return;
    pending.current = pending.current ?? old.hp; // quick second hits add up
    clearTimeout(wait.current);
    // let the XP bubble reach the hero before the fight covers the screen
    wait.current = setTimeout(() => {
      setHit({ damage: pending.current - left, from: pending.current, id: Date.now() });
      pending.current = null;
    }, 950);
  }, [name, left]);

  useEffect(() => {
    if (!hit) return undefined;
    const timer = setTimeout(() => setHit(null), left ? 2600 : 3400);
    return () => clearTimeout(timer);
  }, [hit, left]);

  const bar = (from) => (
    <div className="h-3 rounded-full bg-white/10 overflow-hidden">
      <div className={`h-full bg-red-500 transition-all duration-700 ${from ? 'bb-drain' : ''}`} style={{ width: width(left), '--from': from && width(from), boxShadow: '0 0 12px #EF4444' }} />
    </div>
  );

  return (
    <section className="rounded-[28px] p-4 overflow-hidden" style={{ background: 'radial-gradient(90% 80% at 80% 20%, #7f1d1d99, transparent 70%), #100b16', border: '1px solid #ef444466', boxShadow: '0 0 28px #ef444433' }}>
      <style>{CSS}</style>
      <div className="flex justify-between items-center gap-2">
        <span className="rounded-full bg-red-500/20 px-3 py-1 text-[11px] font-bold text-red-300">Weekly boss</span>
        <span className="text-xs font-bold text-red-300">{left ? `${left} / ${max} HP` : 'DEFEATED'}</span>
      </div>
      <div className="flex items-end justify-between gap-2 mt-2">
        <div className="w-28 h-36 flex items-end justify-center">
          {hero ? <HeroArt hero={hero} className="w-full h-36" /> : <div className="w-full"><Warrior state={state} bare /></div>}
        </div>
        <span className="font-display text-2xl font-bold text-white/60 mb-10">VS</span>
        <Monster dead={!left} className="bb-idle w-36 h-36" />
      </div>
      <div className="font-display text-2xl font-bold text-white text-center my-2 break-words">{name}</div>
      <div className="relative">
        {bar()}
        <div className="absolute inset-0 pointer-events-none rounded-full" style={{ background: 'repeating-linear-gradient(90deg, transparent 0 calc(10% - 2px), #100b16 calc(10% - 2px) 10%)' }} />
      </div>
      <p className="text-xs text-slate-400 text-center mt-2">{left ? `Finish quests to strike with ${style}` : 'You won this week!'}{boost > 0 ? ` · +${boost}% damage` : ''}</p>

      
{hit && createPortal(
        <div key={hit.id} onClick={() => setHit(null)} role="status" className="bb-screen fixed inset-0 z-[90] flex items-center justify-center overflow-hidden p-4" style={{ background: `radial-gradient(circle at 50% 45%, ${color}40, #02040ab3 70%)`, backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)' }}>
          <div className="bb-fx bb-flash pointer-events-none absolute inset-0 opacity-0" style={{ background: color }} />
          {hero && (
            <div aria-label="Your warrior" className="bb-title absolute left-2 rounded-xl border bg-black/70 p-0.5 text-center" style={{ borderColor: color, top: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}>
              <div className="w-12 h-12 overflow-hidden"><div className="w-40 origin-top-left" style={{ transform: 'scale(0.3)' }}><Warrior state={state} bare /></div></div>
              <div className="font-display text-[9px] font-bold text-white">LVL {levelOf(state)}</div>
            </div>
          )}
          <div className={`relative w-full max-w-sm ${tier === 4 ? 'bb-quake' : 'bb-shake'}`}>
            <div className="bb-title text-center font-display text-xl font-bold tracking-[0.15em] mb-[min(2rem,3vh)] px-12" style={{ color, textShadow: `0 0 18px ${color}` }}>{style}</div>
            <div className="flex items-center justify-between">
              <div className="relative w-1/2">
                <div className="bb-fx bb-aura absolute inset-0 rounded-full border-4" style={{ borderColor: color, boxShadow: `0 0 30px ${color}, inset 0 0 30px ${color}` }} />
                <div className={MOVES[tier]}>{hero ? <HeroArt hero={hero} className="w-full h-[min(12rem,28vh)]" /> : <Warrior state={state} bare />}</div>
              </div>
              <div className="relative w-1/2">
                <div className="bb-hurt"><Monster dead={!left} className="w-full" /></div>
                {hero ? <HeroMove id={hero.effect} color={color} /> : <Attack tier={tier} color={color} />}
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} className="bb-fx bb-spark absolute left-1/2 top-1/2 h-1 w-5 origin-left rounded-full opacity-0" style={{ '--a': `${i * 30}deg`, background: i % 2 ? '#fff' : color }} />
                ))}
                <div className="bb-num absolute inset-x-0 top-1/4 text-center font-display text-[clamp(2.25rem,12vw,3.75rem)] font-bold text-gold" style={{ textShadow: '0 4px 0 #7a1020, 0 0 18px #000' }}>-{hit.damage}</div>
              </div>
            </div>
            {boost > 0 && <div className="text-center text-xs font-display tracking-widest text-gold mt-4">WARRIOR BONUS +{boost}%</div>}
            <div className="text-center font-display text-2xl font-bold tracking-widest text-white mt-[min(1.5rem,3vh)] mb-3">{left ? name : 'BOSS DEFEATED!'}</div>
            {bar(hit.from)}
            <div className="text-center text-xs text-slate-400 mt-2">{left} / {max} HP · tap to skip</div>
          </div>
        </div>,
        document.body,
      )}
    </section>
  );
}
