import Icon from '../components/Icon.jsx';
import { useEffect, useRef, useState } from 'react';
import { doneCount } from '../lib/game.js';

export const MAX_SHIELDS = 3;

const CSS = `
.lc-idle{animation:lcIdle 2s ease-in-out infinite}
@keyframes lcIdle{50%{transform:translateY(-10px)}}
.lc-shake{animation:lcShake .15s linear infinite}
@keyframes lcShake{25%{transform:rotate(-12deg) scale(1.1)}75%{transform:rotate(12deg) scale(1.1)}}
.lc-pop{animation:lcPop .6s cubic-bezier(.2,.9,.3,1.6) both}
@keyframes lcPop{from{opacity:0;transform:scale(.2) rotate(-20deg)}}
.reduced-motion .lc-idle,.reduced-motion .lc-shake,.reduced-motion .lc-pop{animation:none}
@media (prefers-reduced-motion:reduce){.lc-idle,.lc-shake,.lc-pop{animation:none}}
`;

function roll(shields) {
  const n = Math.random();
  if (n < 0.1 && shields < MAX_SHIELDS) return { icon: '🛡️', text: '1 Streak Shield', shields: 1, coins: 0 };
  const coins = n < 0.4 ? 80 : 40;
  return { icon: '🪙', text: `${coins} coins`, shields: 0, coins };
}

export default function Chest({ state, onPatch, onBack }) {
  const [opening, setOpening] = useState(false);
  const [prize, setPrize] = useState(null);
  const timer = useRef(null);
  const opened = state.chestDay === state.today;
  const ready = !opened && doneCount(state) > 0;

  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => {
    if (!ready || opening) return;
    const won = roll(state.shields);
    setOpening(true);
    timer.current = setTimeout(() => {
      // saved only when the chest opens, so leaving early keeps it unopened
      onPatch({ chestDay: state.today, coins: (state.coins || 0) + won.coins, shields: state.shields + won.shields });
      setPrize(won);
      setOpening(false);
    }, 1200);
  };

  return (
    <div className="ui-app view-enter space-y-4">
      <style>{CSS}</style>
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="ui-panel rounded-full px-4 py-2 text-xs text-slate-200">‹ Back</button>
        <span className="ui-panel rounded-full px-4 py-2 text-sm font-bold text-gold"><Icon e="🪙" /> {state.coins || 0}</span>
      </div>
      <section className="ui-panel rounded-3xl p-6 text-center">
        <h2 className="font-display text-2xl font-bold text-white">Daily Loot Chest</h2>
        <div className="h-44 flex items-center justify-center">
          {prize
            ? <div className="lc-pop text-8xl"><Icon e={prize.icon} /></div>
            : <div className={`text-8xl ${opening ? 'lc-shake' : ready ? 'lc-idle' : 'grayscale opacity-50'}`}><Icon e="🎁" /></div>}
        </div>
        <p role="status" className="text-sm text-slate-300 mb-4">
          {prize ? `You won ${prize.text}!` : opened ? 'Opened today. Come back tomorrow.' : ready ? 'Your chest is ready.' : 'Complete 1 quest today to unlock it.'}
        </p>
        <button onClick={open} disabled={!ready || opening} className="ui-go w-full py-3.5 rounded-2xl font-display font-bold tracking-widest disabled:opacity-40">
          {opening ? 'OPENING…' : opened ? 'OPENED' : 'OPEN CHEST'}
        </button>
      </section>
      <p className="text-center text-[11px] text-slate-400">Prizes: 40 coins (60%), 80 coins (30%), 1 shield (10%). With full shields, you get 40 coins instead.</p>
    </div>
  );
}
