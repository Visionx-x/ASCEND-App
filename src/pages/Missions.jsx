import { useState } from 'react';
import Icon from '../components/Icon.jsx';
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
  const done = doneCount(state);
  const total = todaysMissions(state).length;
  const pct = total ? Math.min(100, Math.round((done / total) * 100)) : 0;

  return (
    <div className="ui-app view-enter space-y-3">
      <section className="rounded-3xl p-4 flex items-center gap-4" style={{ background: 'linear-gradient(145deg, rgb(var(--accent) / .22), #10141f 75%)', border: '1px solid rgb(var(--accent) / .4)', boxShadow: '0 0 20px rgb(var(--accent) / .14)' }}>
        <div className="w-16 h-16 shrink-0 rounded-full flex items-center justify-center" style={{ background: `conic-gradient(rgb(var(--accent)) ${pct}%, #ffffff14 0)` }}>
          <div className="w-12 h-12 rounded-full bg-[#10141f] flex items-center justify-center text-sm font-bold text-white">{pct}%</div>
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-display text-2xl font-bold text-white">Mission log</h2>
          <p className="text-xs text-slate-300">{done}/{total} done today</p>
        </div>
        <button onClick={onAdd} aria-label="Add Mission" className="ui-go px-4 py-2 rounded-full font-bold text-xs">+ Add</button>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }} onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold ${filter === f ? 'ui-go' : 'ui-panel text-slate-300'}`}>{f}</button>
        ))}
      </div>

      {SLOTS.map((slot) => {
        const group = list.filter((m) => m.slot === slot);
        if (!group.length) return null;
        return (
          <section key={slot} className="space-y-2">
            <h3 className="flex justify-between text-xs tracking-[0.15em] uppercase text-slate-400 pt-1"><span>{slot}</span><span>{group.length}</span></h3>
            {group.map((m) => <MissionCard key={m.id} mission={m} done={!!state.done[m.id]} offDay={!state.done[m.id] && !scheduledOn(m, state.today)} onToggle={onToggle} onEdit={onEdit} timerProps={timerProps} />)}
          </section>
        );
      })}
      {!list.length && (
        <div className="ui-panel rounded-3xl p-8 text-center">
          <div className="text-4xl"><Icon e="🎯" /></div>
          <div className="mt-2 text-sm text-slate-300">No missions match this filter.</div>
        </div>
      )}
    </div>
  );
}
