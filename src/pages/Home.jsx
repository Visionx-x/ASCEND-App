import Icon from '../components/Icon.jsx';
import Warrior from '../components/Warrior.jsx';
import BossBattle from '../components/BossBattle.jsx';
import MissionCard, { TimerButton } from '../components/MissionCard.jsx';
import { HeroArt, heroOf } from './items.jsx';
import { AttrIcon } from '../components/Icons.jsx';
import { ATTR_META, SLOTS } from '../lib/constants.js';
import { bossOf, completionPct, dailyXP, doneCount, streakOf, todaysMissions } from '../lib/game.js';

export default function Home({ state, heroRef, onToggle, onAdd, timerProps }) {
  const today = todaysMissions(state);
  const open = today.filter((m) => !state.done[m.id]).sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
  const next = open.find((m) => m.id === state.timer?.id) || open[0];
  const rest = today.filter((m) => m !== next).sort((a, b) => !!state.done[a.id] - !!state.done[b.id]);
  const boss = bossOf(state);
  const pct = completionPct(state);
  const attr = next && ATTR_META[next.attribute];

  return (
    <div className="ui-app space-y-4">

      <section ref={heroRef} className="ui-panel rounded-[28px] p-1.5">
        {heroOf(state.skin) ? (
          <div className="relative rounded-[22px] px-3 pt-3 pb-4 text-center" style={{ background: `radial-gradient(circle at 50% 40%, ${heroOf(state.skin).color}55, #070d20 72%)` }}>
            <HeroArt hero={heroOf(state.skin)} className="ui-float w-full h-64" />
            <div className="font-display text-2xl font-bold text-white mt-2">{heroOf(state.skin).name}</div>
            <div className="text-xs font-bold" style={{ color: heroOf(state.skin).color }}>{heroOf(state.skin).rarity} hero{state.activeTitle ? ` · ${state.activeTitle}` : ''}</div>
          </div>
        ) : <Warrior state={state} />}
      </section>

      {next ? (
        <section key={next.id} data-testid="next" className="ui-quest rounded-[28px] p-4 text-white">
          <div className="flex items-start gap-3">
            <div className="w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center ui-float bg-white/10 border border-white/30">
              <AttrIcon attr={next.attribute} className="w-8 h-8" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-white/80">Up next, {next.slot}</div>
              <div className="font-display text-lg font-bold leading-tight">{next.title}</div>
              <div className="flex gap-1.5 mt-2 text-[11px] font-bold">
                <span className="px-2 py-0.5 rounded-full bg-white/20">{attr.short}</span>
                <span className="px-2 py-0.5 rounded-full bg-white/20">{next.difficulty}</span>
              </div>
            </div>
            <div className="text-right font-display font-bold leading-none">
              <div className="text-4xl">+{next.xp}</div>
              <div className="text-xs mt-1">XP</div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <button onClick={(e) => onToggle(next.id, e.currentTarget)} className="ui-go ui-shine flex-1 py-3.5 rounded-2xl font-display font-bold tracking-widest">COMPLETE</button>
            {next.minutes > 0 && <TimerButton mission={next} {...timerProps} />}
          </div>
        </section>
      ) : (
        <section className="ui-panel rounded-[28px] p-6 text-center">
          <div className="text-5xl"><Icon e={today.length ? '🏆' : '🌙'} /></div>
          <div className="mt-2 font-display font-bold tracking-widest text-white">{today.length ? 'ALL QUESTS COMPLETE' : 'REST DAY'}</div>
        </section>
      )}

      <section className="grid grid-cols-3 gap-2">
        {[['🔥', streakOf(state), 'Streak'], ['⚡', `+${dailyXP(state)}`, 'XP today'], ['🛡️', state.shields, 'Shields']].map(([icon, v, label]) => (
          <div key={label} className="ui-panel rounded-2xl py-3 text-center">
            <div className="text-lg leading-none"><Icon e={icon} /></div>
            <div className="font-display text-2xl font-bold mt-1" style={{ color: 'rgb(var(--accent))' }}>{v}</div>
            <div className="text-[11px] text-slate-300">{label}</div>
          </div>
        ))}
      </section>

      <BossBattle state={state} name={boss.name} hp={boss.dead ? 0 : boss.hp} max={boss.max} />

      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-base font-bold text-white">Daily quests · {doneCount(state)}/{today.length}</h2>
          <button onClick={onAdd} aria-label="Add Mission" className="ui-go px-4 py-2 rounded-full font-bold text-xs">+ Add</button>
        </div>
        <div className="h-2 mb-3 rounded-full bg-white/10 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, rgb(var(--accent-2)), rgb(var(--accent)))' }} />
        </div>
        <div className="space-y-2">
          {rest.map((m) => (
            <MissionCard key={m.id} mission={m} done={!!state.done[m.id]} onToggle={onToggle} timerProps={timerProps} />
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-400">Swipe a quest right to complete it</p>
      </section>
    </div>
  );
}
