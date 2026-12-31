import { useEffect, useState } from 'react';
import Warrior, { FORMS } from './Warrior.jsx';
import { TIERS } from '../lib/constants.js';

const CSS = `
.lu-shake{animation:luShake .12s linear infinite, luGlow 1.8s ease-in forwards}
.lu-flash{animation:luFlash .9s ease-out forwards}
.lu-in{animation:luIn .7s cubic-bezier(.2,1.4,.4,1) both}
.lu-ring{animation:luRing 1.2s ease-out both}
.lu-spark{animation:luSpark 1.1s ease-out both}
.lu-rays{animation:luSpin 18s linear infinite}
@keyframes luShake{25%{translate:-3px 1px}75%{translate:3px -1px}}
@keyframes luGlow{to{filter:brightness(3) saturate(0);scale:1.06}}
@keyframes luFlash{0%{opacity:1}100%{opacity:0}}
@keyframes luIn{from{opacity:0;scale:.6}}
@keyframes luRing{from{scale:.2;opacity:1}to{scale:3.2;opacity:0}}
@keyframes luSpark{from{transform:rotate(var(--a)) translateY(0);opacity:1}to{transform:rotate(var(--a)) translateY(-240px);opacity:0}}
@keyframes luSpin{to{rotate:360deg}}
`;

const tierIndex = (level) => Math.max(0, TIERS.filter((t) => level >= t.minLevel).length - 1);
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* Full screen level-up. A new tier gets the evolution: charge, flash, reveal. */
export default function LevelUp({ state, fromLevel, level, onClose }) {
  const index = tierIndex(level);
  const evolved = index > tierIndex(fromLevel);
  const [ready, setReady] = useState(!evolved || calm());
  const color = (FORMS[index] ?? FORMS[FORMS.length - 1]).main;
  const next = TIERS[index + 1];

  useEffect(() => {
    if (ready) return undefined;
    const timer = setTimeout(() => setReady(true), 1800);
    return () => clearTimeout(timer);
  }, [ready]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Level up" className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#05070A]">
      <style>{CSS}</style>
      {ready && !calm() && (
        <>
          <div className="lu-rays absolute w-[900px] h-[900px] rounded-full opacity-20" style={{ background: `repeating-conic-gradient(${color} 0 6deg, transparent 6deg 24deg)`, maskImage: 'radial-gradient(circle, #000 10%, transparent 68%)', WebkitMaskImage: 'radial-gradient(circle, #000 10%, transparent 68%)' }} />
          <div className="lu-ring absolute w-40 h-40 rounded-full border-4" style={{ borderColor: color }} />
          {Array.from({ length: 28 }, (_, i) => (
            <span key={i} className="lu-spark absolute w-1 h-4 rounded-full" style={{ '--a': `${i * (360 / 28)}deg`, background: color, animationDelay: `${(i % 4) * 0.06}s` }} />
          ))}
        </>
      )}

      <div className="relative w-full max-w-sm px-5 text-center">
        <div className="text-[11px] font-display tracking-[0.35em] uppercase" style={{ color }}>
          {!ready ? 'Evolving…' : evolved ? 'Evolution complete' : 'Power increased'}
        </div>
        <h2 className="font-display text-5xl font-bold text-white mt-1" style={{ textShadow: `0 0 24px ${color}` }}>
          {!ready ? '???' : evolved ? TIERS[index].name.toUpperCase() : 'LEVEL UP!'}
        </h2>

        <div key={ready ? 'new' : 'old'} className={`my-4 ${ready ? 'lu-in' : 'lu-shake'}`}>
          <Warrior state={state} compact={false} bare previewLevel={ready ? level : fromLevel} />
        </div>

        {/* keeps its space while hidden so the character does not jump */}
        <div className={ready ? '' : 'invisible'}>
          <div className="flex items-center justify-center gap-4 font-display font-bold">
            <span className="text-2xl text-slate-500">{fromLevel}</span>
            <span style={{ color }}>➜</span>
            <span className="text-5xl" style={{ color }}>{level}</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            {next ? `Next evolution: ${next.name} at level ${next.minLevel}` : 'You reached the final form.'}
          </p>
          <button onClick={onClose} className="mt-4 w-full py-3 rounded-xl font-display font-bold tracking-widest text-sm text-[#06120D]" style={{ background: color, boxShadow: `0 0 24px ${color}88` }}>
            CONTINUE
          </button>
        </div>
      </div>
      {ready && evolved && !calm() && <div className="lu-flash absolute inset-0 bg-white pointer-events-none" />}
    </div>
  );
}
