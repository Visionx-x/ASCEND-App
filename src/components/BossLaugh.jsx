import { createPortal } from 'react-dom';
import { Monster } from './BossBattle.jsx';

const CSS = `
.bl-grow{animation:blGrow .9s cubic-bezier(.2,1.5,.4,1) both}
.bl-laugh{animation:blLaugh .28s ease-in-out .9s infinite alternate}
.bl-ha{animation:blHa 1.6s ease-out infinite both}
@keyframes blGrow{from{transform:scale(.2);opacity:0}}
@keyframes blLaugh{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-14px) rotate(4deg) scale(1.06)}}
@keyframes blHa{from{opacity:0;transform:translateY(30px) scale(.6)}30%{opacity:1}to{opacity:0;transform:translateY(-50px) scale(1.3)}}
@media (prefers-reduced-motion:reduce){[class*="bl-"]{animation:none!important}}
`;
const HA = [['6%', '14%', 0], ['68%', '10%', 0.4], ['2%', '46%', 0.8], ['72%', '42%', 1.2], ['38%', '4%', 0.6]];

/* Shown after missed missions: the boss laughs and gets stronger. */
export default function BossLaugh({ laugh, boss, onClose }) {
  return createPortal(
    <div role="alertdialog" aria-label="The boss grew stronger" className="fixed inset-0 z-[95] flex items-center justify-center p-6 text-center overflow-hidden"
      style={{ background: 'radial-gradient(circle at 50% 35%, #5B0F14, #07090B 70%)' }}>
      <style>{CSS}</style>
      <div className="w-full max-w-sm">
        <div className="relative h-64">
          {HA.map(([left, top, delay], i) => (
            <span key={i} className="bl-ha absolute font-display text-3xl font-bold text-red-400" style={{ left, top, animationDelay: `${delay}s` }}>HA HA!</span>
          ))}
          <div className="bl-grow"><div className="bl-laugh"><Monster className="w-60 h-60 mx-auto" /></div></div>
        </div>
        <h2 className="font-display text-4xl font-bold tracking-wider text-white mt-4">YOU FAILED!</h2>
        <p className="text-sm text-slate-300 mt-1">{laugh.count} {laugh.count === 1 ? 'mission' : 'missions'} missed. {boss.name} feeds on your XP.</p>
        <div className="grid grid-cols-2 gap-3 my-5 font-display font-bold">
          <div className="rounded-2xl border border-white/10 bg-black/40 py-3"><div className="text-3xl text-slate-200">-{laugh.xp}</div><div className="text-[10px] tracking-widest text-slate-500">YOUR XP</div></div>
          <div className="rounded-2xl border border-red-500/40 bg-red-500/10 py-3"><div className="text-3xl text-red-400">+{laugh.xp}</div><div className="text-[10px] tracking-widest text-slate-400">BOSS POWER</div></div>
        </div>
        <button onClick={onClose} className="w-full py-3 rounded-xl bg-red-500 text-white font-display font-bold tracking-widest">I WILL TAKE REVENGE</button>
      </div>
    </div>,
    document.body,
  );
}
