import Warrior from '../components/Warrior.jsx';
import MissionCard, { TimerButton } from '../components/MissionCard.jsx';
import { ATTR_META, SLOTS } from '../lib/constants.js';
import { bossOf, doneCount, todaysMissions } from '../lib/game.js';

export default function Home({ state, heroRef, onToggle, onAdd, timerProps }) {
  const today = todaysMissions(state);
  const open = today.filter((m) => !state.done[m.id]).sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
  const next = open.find((m) => m.id === state.timer?.id) || open[0];
  const rest = today.filter((m) => m !== next).sort((a, b) => !!state.done[a.id] - !!state.done[b.id]);
  const boss = bossOf(state);

  return (
    <div className="view-enter space-y-3">
      <section ref={heroRef} className="glass-card rounded-3xl p-1.5"><Warrior state={state} /></section>

      {next ? (
        <section data-testid="next" className="glass-card-emerald rounded-2xl p-4">
          <div className="flex justify-between text-[10px] font-display tracking-[0.2em] uppercase text-emerald-accent">
            <span>Next mission · {next.slot}</span>
            <span className="text-gold">+{next.xp} XP · {ATTR_META[next.attribute].short}</span>
          </div>
          <div className="font-display text-xl font-bold text-white my-1.5">{next.title}</div>
          <div className="flex items-center gap-2">
            <button onClick={(e) => onToggle(next.id, e.currentTarget)} className="flex-1 py-2.5 rounded-xl font-display font-bold tracking-widest text-sm bg-emerald-glow text-[#06120D] active:scale-[0.98]">COMPLETE</button>
            {next.minutes > 0 && <TimerButton mission={next} {...timerProps} />}
          </div>
        </section>
      ) : (
        <section className="glass-card-emerald rounded-2xl p-4 text-center font-display font-bold tracking-widest text-emerald-glow">
          {today.length ? 'ALL MISSIONS COMPLETE 🏆' : 'REST DAY'}
        </section>
      )}

      <section className="glass-card rounded-2xl p-3">
        <div className="flex justify-between text-xs">
          <span className="font-display font-bold tracking-wider text-white">👹 {boss.name}</span>
          <span className={boss.dead ? 'text-emerald-glow font-bold' : 'text-red-300'}>{boss.dead ? 'DEFEATED' : `${boss.hp} / ${boss.max} HP`}</span>
        </div>
        <div className="h-2 mt-2 rounded-full bg-white/[0.06] overflow-hidden">
          <div className="h-full bg-red-500 transition-all duration-700" style={{ width: `${(boss.hp / boss.max) * 100}%` }} />
        </div>
        <p className="mt-1 text-[10px] text-slate-400">Weekly boss. Each XP you earn is 1 damage. New boss on Monday.</p>
      </section>

      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-sm font-bold tracking-[0.2em] uppercase text-white">Today · {doneCount(state)}/{today.length}</h2>
          <button onClick={onAdd} aria-label="Add Mission" className="px-3 py-1 rounded-lg bg-emerald-glow text-[#06120D] font-bold text-xs">+ ADD</button>
        </div>
        <div className="space-y-2">
          {rest.map((m) => <MissionCard key={m.id} mission={m} done={!!state.done[m.id]} onToggle={onToggle} timerProps={timerProps} />)}
        </div>
        <p className="mt-2 text-center text-[10px] text-slate-500">Swipe a mission right to complete it</p>
      </section>
    </div>
  );
}
