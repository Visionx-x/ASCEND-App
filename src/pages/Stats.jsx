import RadarChart from '../components/RadarChart.jsx';
import { AttrIcon } from '../components/Icons.jsx';
import { ATTR_META } from '../lib/constants.js';
import { attrLevel, lastSevenDays, shiftDay, weekStart } from '../lib/game.js';

export default function Stats({ state }) {
  const days = lastSevenDays(state);
  const max = Math.max(250, ...days.map((d) => d.xp));
  const ranked = Object.keys(state.attributes).sort((a, b) => state.attributes[b].points - state.attributes[a].points);
  const first = shiftDay(weekStart(state.today), -77); // 12 weeks, Monday first
  const cells = Array.from({ length: 84 }, (_, i) => shiftDay(first, i));
  const shade = (xp) => (xp >= 150 ? 'bg-emerald-glow' : xp >= 75 ? 'bg-emerald-accent/70' : xp > 0 ? 'bg-emerald-accent/35' : 'bg-white/[0.06]');
  return (
    <div className="view-enter space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold tracking-wider text-white">REAL-LIFE ATTRIBUTES</h2>
        <p className="text-xs text-slate-400">Progress directly tied to completed missions</p>
      </div>
      <section className="grid grid-cols-2 gap-2.5">
        {[['Strongest', ranked[0]], ['Needs work', ranked.at(-1)]].map(([label, key]) => (
          <div key={label} className="glass-card rounded-2xl p-3">
            <div className="text-[9px] font-display tracking-widest uppercase text-slate-400">{label}</div>
            <div className="font-display text-sm font-bold" style={{ color: ATTR_META[key].color }}>{key}</div>
            <div className="text-[10px] text-slate-400">Level {attrLevel(state, key)}</div>
          </div>
        ))}
      </section>
      <section className="glass-card rounded-2xl p-4">
        <h3 className="font-display text-xs font-bold tracking-[0.2em] uppercase text-slate-300 mb-3">Last 12 Weeks</h3>
        <div className="grid grid-rows-7 grid-flow-col gap-1">
          {cells.map((key) => (
            <div key={key} title={`${key}: ${state.history[key] || 0} XP`} className={`h-4 rounded-sm ${key > state.today ? 'invisible' : shade(state.history[key] || 0)}`} />
          ))}
        </div>
      </section>
      <section className="glass-card rounded-2xl p-4"><RadarChart attributes={state.attributes} /></section>
      <section className="space-y-2.5">
        {Object.entries(state.attributes).map(([key, data]) => {
          const meta = ATTR_META[key];
          return (
            <div key={key} className="glass-card rounded-2xl p-3.5">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center border" style={{ background: `${meta.color}18`, borderColor: `${meta.color}40`, color: meta.color }}><AttrIcon attr={key} /></div>
                  <div>
                    <div className="font-display text-sm font-bold tracking-wider text-white">{key}</div>
                    <div className="text-[10px] text-slate-400">{meta.desc}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-sm font-bold" style={{ color: meta.color }}>LVL {Math.floor(data.points / 100)}</div>
                  <div className="text-[9px] text-slate-500">{data.count} activities</div>
                </div>
              </div>
              <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${data.points % 100}%`, background: meta.color }} />
              </div>
            </div>
          );
        })}
      </section>
      <section className="glass-card rounded-2xl p-4">
        <h3 className="font-display text-xs font-bold tracking-[0.2em] uppercase text-slate-300 mb-3">Weekly XP Output</h3>
        <div className="flex items-end h-24 gap-2">
          {days.map(({ key, xp }, i) => (
            <div key={key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
              <div className={`w-full rounded-t-md transition-all ${i === 6 ? 'bg-emerald-glow' : 'bg-emerald-accent/35'}`} style={{ height: `${Math.max(6, (xp / max) * 75)}%` }} />
              <span className={`text-[9px] font-display ${i === 6 ? 'text-emerald-glow font-bold' : 'text-slate-500'}`}>{'SMTWTFS'[new Date(`${key}T00:00`).getDay()]}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
