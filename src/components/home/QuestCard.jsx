import { useRef } from 'react';
import { AttrIcon } from '../Icons.jsx';
import { TimerButton } from '../MissionCard.jsx';

export default function QuestCard({ mission, done, onToggle, timerProps }) {
  const drag = useRef(null);
  const down = (e) => { if (!done) drag.current = { x: e.clientX, dx: 0 }; };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    d.dx = Math.max(0, Math.min(120, e.clientX - d.x));
    e.currentTarget.style.transform = `translateX(${d.dx}px)`;
  };
  const end = (e) => {
    const d = drag.current;
    drag.current = null;
    e.currentTarget.style.transform = '';
    if (d && d.dx > 90 && e.type === 'pointerup') onToggle(mission.id, e.currentTarget);
  };

  return (
    <div className={`hm-card rounded-3xl p-3 flex items-center gap-3 ${done ? 'opacity-60' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onPointerLeave={end}
      onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
      <div className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center border border-white/20" style={{ background: 'radial-gradient(circle at 32% 25%, #ffffff55, rgb(var(--accent) / .25) 40%, rgb(var(--accent) / .45))' }}>
        <AttrIcon attr={mission.attribute} className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-bold text-white truncate ${done ? 'line-through' : ''}`}>{mission.title}</div>
        <div className="text-[11px] text-slate-400">{mission.slot} · <span className="font-bold text-amber-300">+{mission.xp} XP</span></div>
      </div>
      {!done && mission.minutes > 0 && <TimerButton mission={mission} {...timerProps} />}
      <button onClick={(e) => onToggle(mission.id, e.currentTarget)} aria-pressed={done} aria-label={done ? `Undo ${mission.title}` : `Complete ${mission.title}`}
        className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center border-2 ${done ? 'bg-emerald-500 border-emerald-400' : 'border-white/30'}`}>
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: done ? 1 : 0.35 }}><path d="M5 13l4 4L19 7" /></svg>
      </button>
    </div>
  );
}
