import { useState } from 'react';
import MissionCard from '../components/MissionCard.jsx';
import { ATTR_META, SLOTS } from '../lib/constants.js';
import { doneCount, scheduledOn, todaysMissions } from '../lib/game.js';

const FILTERS = ['All', 'Active', 'Completed', ...Object.keys(ATTR_META)];

export default function Missions({ state, onToggle, onEdit, onAdd, timerProps }) {
  const [filter, setFilter] = useState('All');
  const list = state.missions.filter((m) => {
    if (filter === 'All') return true;
    if (filter === 'Active') return !state.done[m.id] && scheduledOn(m, state.today);
    if (filter === 'Completed') return !!state.done[m.id];
    return m.attribute === filter;
  });

  return (
    <div className="view-enter space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-wider text-white">MISSION LOG</h2>
          <p className="text-xs text-slate-400">{doneCount(state)}/{todaysMissions(state).length} done today</p>
        </div>
        <button onClick={onAdd} aria-label="Add Mission" className="px-3 py-1.5 rounded-lg bg-emerald-glow text-[#06120D] font-bold text-xs">+ ADD</button>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-full text-[11px] font-display tracking-wider uppercase whitespace-nowrap border ${filter === f ? 'bg-emerald-glow text-[#06120D] border-emerald-glow font-bold' : 'bg-white/[0.03] text-slate-400 border-white/10'}`}>{f}</button>
        ))}
      </div>
      {SLOTS.map((slot) => {
        const group = list.filter((m) => m.slot === slot);
        if (!group.length) return null;
        return (
          <section key={slot} className="space-y-2">
            <h3 className="font-display text-xs font-bold tracking-[0.2em] uppercase text-slate-400">{slot}</h3>
            {group.map((m) => <MissionCard key={m.id} mission={m} done={!!state.done[m.id]} offDay={!state.done[m.id] && !scheduledOn(m, state.today)} onToggle={onToggle} onEdit={onEdit} timerProps={timerProps} />)}
          </section>
        );
      })}
      {!list.length && <div className="glass-card rounded-2xl p-8 text-center text-xs text-slate-400">No missions match this filter.</div>}
    </div>
  );
}
