import RadarChart from '../components/RadarChart.jsx';
import { AttrIcon } from '../components/Icons.jsx';
import { ATTR_META } from '../lib/constants.js';
import { attrLevel, lastSevenDays, shiftDay, weekStart } from '../lib/game.js';

const label = 'text-xs tracking-[0.15em] uppercase text-slate-400 pt-1';
const card = (c) => ({ background: `linear-gradient(145deg, ${c}38, #10141f 75%)`, border: `1px solid ${c}66`, boxShadow: `0 0 20px ${c}22` });

export default function Stats({ state }) {
  const days = lastSevenDays(state);
  const max = Math.max(250, ...days.map((d) => d.xp));
  const week = days.reduce((n, d) => n + d.xp, 0);
  const ranked = Object.keys(state.attributes).sort((a, b) => state.attributes[b].points - state.attributes[a].points);
  const first = shiftDay(weekStart(state.today), -77); // 12 weeks, Monday first
  const cells = Array.from({ length: 84 }, (_, i) => shiftDay(first, i));
  const shade = (xp) => (xp >= 150 ? 1 : xp >= 75 ? 0.65 : xp > 0 ? 0.35 : 0);

  return (
    <div className="ui-app view-enter space-y-3">
      <section className="ui-panel rounded-3xl p-4 flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Your stats</h2>
          <p className="text-xs text-slate-400">Built from completed missions</p>
        </div>
        <div className="text-right">
          <div className="font-display text-3xl font-bold" style={{ color: 'rgb(var(--accent))' }}>{week}</div>
          <div className="text-[11px] text-slate-400">XP in 7 days</div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3">
        {[['Strongest', ranked[0]], ['Needs work', ranked.at(-1)]].map(([title, key]) => (
          <div key={title} className="rounded-3xl p-4" style={card(ATTR_META[key].color)}>
            <div className="text-3xl mb-2" style={{ color: ATTR_META[key].color }}><AttrIcon attr={key} className="w-8 h-8" /></div>
            <div className="text-[11px] text-slate-300">{title}</div>
            <div className="font-display font-bold text-white">{key}</div>
            <div className="text-xs text-slate-300">Level {attrLevel(state, key)}</div>
          </div>
        ))}
      </section>

      <h3 className={label}>This week</h3>
      <section className="ui-panel rounded-3xl p-4">
        <div className="flex items-end h-32 gap-2">
          {days.map(({ key, xp }, i) => (
            <div key={key} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <span className="text-[9px] text-slate-400">{xp || ''}</span>
              <div className="w-full rounded-full transition-all" style={{ height: `${Math.max(6, (xp / max) * 70)}%`, background: 'linear-gradient(rgb(var(--accent)), rgb(var(--accent-2)))', opacity: i === 6 ? 1 : 0.45 }} />
              <span className={`text-[10px] ${i === 6 ? 'text-white font-bold' : 'text-slate-500'}`}>{'SMTWTFS'[new Date(`${key}T00:00`).getDay()]}</span>
            </div>
          ))}
        </div>
      </section>

      <h3 className={label}>Last 12 weeks</h3>
      <section className="ui-panel rounded-3xl p-4">
        <div className="grid grid-rows-7 grid-flow-col gap-1">
          {cells.map((key) => {
            const level = shade(state.history[key] || 0);
            return <div key={key} title={`${key}: ${state.history[key] || 0} XP`} className={`h-4 rounded ${key > state.today ? 'invisible' : ''}`} style={{ background: level ? `rgb(var(--accent) / ${level})` : '#ffffff0f' }} />;
          })}
        </div>
      </section>

      <h3 className={label}>Attributes</h3>
      <section className="ui-panel rounded-3xl p-4"><RadarChart attributes={state.attributes} /></section>
      <section className="ui-panel rounded-3xl divide-y divide-white/10">
        {Object.entries(state.attributes).map(([key, data]) => {
          const meta = ATTR_META[key];
          return (
            <div key={key} className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${meta.color}22`, color: meta.color }}><AttrIcon attr={key} /></div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white">{key}</div>
                  <div className="text-xs text-slate-400">{meta.desc}</div>
                </div>
                <div className="text-right">
                  <div className="font-display font-bold" style={{ color: meta.color }}>LVL {Math.floor(data.points / 100)}</div>
                  <div className="text-[10px] text-slate-500">{data.count} activities</div>
                </div>
              </div>
              <div className="h-1.5 mt-3 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${data.points % 100}%`, background: meta.color, boxShadow: `0 0 10px ${meta.color}` }} />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
