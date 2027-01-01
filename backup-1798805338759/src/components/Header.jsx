import { dailyXP, levelOf, rankFor } from '../lib/game.js';

function greeting(hour) {
  if (hour < 12) return 'GOOD MORNING';
  if (hour < 17) return 'GOOD AFTERNOON';
  return 'GOOD EVENING';
}

export default function Header({ state, unread, onBell, onProfile }) {
  const level = levelOf(state);
  return (
    <header className="safe-top px-5 pb-2.5 flex items-center justify-between relative z-20 shrink-0 border-b border-white/[0.04] bg-[#101315]/70 backdrop-blur-md">
      <div className="flex flex-col">
        <span className="text-[10px] font-display tracking-[0.22em] text-emerald-accent">{greeting(new Date().getHours())}, {state.name || 'WARRIOR'}</span>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[11px] font-display font-bold tracking-wider px-2 py-0.5 rounded bg-emerald-accent/15 text-emerald-glow border border-emerald-accent/30">{rankFor(level)}</span>
          <span className="text-[11px] font-grotesk text-gold font-semibold">+{dailyXP(state)} XP</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={onBell} aria-label="Notifications" className="relative w-9 h-9 rounded-xl glass-card flex items-center justify-center text-slate-300 active:scale-95">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {unread && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-glow" />}
        </button>
        <button onClick={onProfile} aria-label="Profile" className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-accent/30 to-purple-deep/30 border border-emerald-accent/40 text-xs font-display font-bold text-white active:scale-95">
          {state.avatar}
        </button>
      </div>
    </header>
  );
}
