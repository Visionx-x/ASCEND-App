import { useEffect, useRef, useState } from 'react';
import { ATTR_META, DIFF_STYLES } from '../lib/constants.js';
import { AttrIcon } from './Icons.jsx';

export function TimerButton({ mission, timer, onStart, onStop }) {
  const active = timer?.id === mission.id;
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);
  const left = active ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : mission.minutes * 60;
  return (
    <button onClick={() => (active ? onStop() : onStart(mission))} className={`text-[11px] font-grotesk font-semibold px-2 py-0.5 rounded border ${active ? 'border-emerald-glow text-emerald-glow' : 'border-white/15 text-slate-300'}`}>
      {active ? '■' : '▶'} {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
    </button>
  );
}

export default function MissionCard({ mission, done, offDay, onToggle, onEdit, timerProps }) {
  const attr = ATTR_META[mission.attribute];
  const start = useRef(null);
  const [dx, setDx] = useState(0);

  // Swipe right to complete
  const down = (e) => { if (!done && !offDay && !e.target.closest('button')) start.current = [e.clientX, e.clientY]; };
  const move = (e) => {
    if (!start.current) return;
    const x = e.clientX - start.current[0];
    if (x > 8 && x > Math.abs(e.clientY - start.current[1])) setDx(Math.min(x, 110));
  };
  const up = (e) => {
    if (dx >= 80) onToggle(mission.id, e.currentTarget);
    start.current = null;
    setDx(0);
  };
  const cancel = () => { start.current = null; setDx(0); };

  return (
    <div
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      data-mission={mission.title}
      style={{ transform: `translateX(${dx}px)`, touchAction: 'pan-y' }}
      className={`glass-card rounded-2xl p-3 flex items-center gap-3 ${done ? 'mission-completed' : ''} ${offDay ? 'opacity-50' : ''} ${dx >= 80 ? '!border-emerald-glow' : ''}`}
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border" style={{ background: `${attr.color}16`, borderColor: `${attr.color}40`, color: attr.color }}>
        <AttrIcon attr={mission.attribute} />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium truncate ${done ? 'line-through text-slate-400' : 'text-white'}`}>{mission.title}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-[10px] font-display tracking-wider uppercase px-1.5 rounded border ${DIFF_STYLES[mission.difficulty]}`}>{mission.difficulty}</span>
          <span className="text-[11px] font-grotesk font-semibold text-gold">+{mission.xp} XP</span>
          {offDay && <span className="text-[10px] text-slate-400">Not today</span>}
          {timerProps && mission.minutes > 0 && !done && !offDay && <TimerButton mission={mission} {...timerProps} />}
        </div>
      </div>
      {onEdit && <button onClick={() => onEdit(mission)} aria-label={`Edit ${mission.title}`} className="w-7 h-7 rounded-lg bg-white/5 text-slate-400 text-xs">✎</button>}
      <button
        disabled={offDay}
        onClick={(e) => onToggle(mission.id, e.currentTarget)}
        aria-label={`Toggle ${mission.title}`}
        aria-pressed={done}
        className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 active:scale-90 ${done ? 'bg-emerald-glow border-emerald-glow text-[#06120D] check-pop' : 'bg-white/[0.04] border-white/15 text-transparent'}`}
      >
        ✓
      </button>
    </div>
  );
}
