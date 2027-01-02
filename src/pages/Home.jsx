import Warrior from '../components/Warrior.jsx';
import BossBattle from '../components/BossBattle.jsx';
import { TimerButton } from '../components/MissionCard.jsx';
import QuestCard from '../components/home/QuestCard.jsx';
import { calm, tilt, useCount } from '../components/home/fx.js';
import '../components/home/home.css';
import { HeroArt, heroOf } from './items.jsx';
import { AttrIcon } from '../components/Icons.jsx';
import { ATTR_META, SLOTS } from '../lib/constants.js';
import { bossOf, completionPct, dailyXP, doneCount, levelOf, streakOf, todaysMissions } from '../lib/game.js';

const ICONS = {
  streak: 'M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 1.5-4.5 3-6 0 2 1 3 2 3 2 0 0-5 1-9z',
  xp: 'M13 2L4 14h7l-1 8 9-12h-7z',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  trophy: 'M7 3h10v6a5 5 0 01-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8M10 18h4',
  moon: 'M20 15A9 9 0 019 4a9 9 0 1011 11z',
};
const Symbol = ({ name, color = '#fff', className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 5px ${color})` }}>
    <path d={ICONS[name]} />
  </svg>
);
const bubble = (c) => ({ borderRadius: '50%', border: '1px solid #ffffff40', background: `radial-gradient(circle at 32% 25%, #ffffff59, ${c}26 30%, ${c}14 60%, ${c}80)`, boxShadow: `0 0 18px ${c}55, inset -5px -7px 14px ${c}66` });

// A bubble with the XP flies from the tapped quest up to the character
function flyXP(from, to, xp) {
  if (!to || !document.body.animate) return;
  const start = from?.getBoundingClientRect?.() || { left: window.innerWidth / 2, top: window.innerHeight * 0.75, width: 0, height: 0 };
  const end = to.getBoundingClientRect();
  const el = document.createElement('div');
  el.textContent = `+${xp}`;
  el.style.cssText = 'position:fixed;z-index:90;pointer-events:none;width:52px;height:52px;margin:-26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;border:1px solid #fff8;background:radial-gradient(circle at 30% 25%,#fff,rgb(var(--accent)/.8) 35%,rgb(var(--accent-2)/.7));box-shadow:0 0 22px rgb(var(--accent))';
  el.style.left = `${start.left + start.width / 2}px`;
  el.style.top = `${start.top + start.height / 2}px`;
  document.body.appendChild(el);
  const dx = end.left + end.width / 2 - (start.left + start.width / 2);
  const dy = end.top + Math.min(end.height / 2, 140) - (start.top + start.height / 2);
  el.animate([
    { transform: 'scale(.4)', opacity: 0 },
    { transform: `translate(${dx * 0.3}px, ${dy * 0.2 - 40}px) scale(1.25)`, opacity: 1, offset: 0.3 },
    { transform: `translate(${dx}px, ${dy}px) scale(.35)`, opacity: 0.2 },
  ], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => el.remove();
}

const Count = ({ value, plus }) => {
  const shown = useCount(value);
  return <>{plus ? '+' : ''}{shown}</>;
};

export default function Home({ state, heroRef, onToggle, onAdd, timerProps }) {
  const today = todaysMissions(state);
  const open = today.filter((m) => !state.done[m.id]).sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
  const next = open.find((m) => m.id === state.timer?.id) || open[0];
  const rest = today.filter((m) => m !== next).sort((a, b) => !!state.done[a.id] - !!state.done[b.id]);
  const boss = bossOf(state);
  const pct = Math.min(100, Math.max(0, completionPct(state) || 0));
  const hero = heroOf(state.skin);
  const attr = next && ATTR_META[next.attribute];

  const complete = (id, source) => {
    const mission = today.find((m) => m.id === id);
    if (mission && !state.done[id] && !calm(state)) flyXP(source, heroRef.current, mission.xp);
    onToggle(id, source);
  };

  return (
    <div className="ui-app hm space-y-4">
      <section ref={heroRef} className="text-center pt-1">
        <div className="relative mx-auto w-64 h-64" style={{ transition: 'transform .25s', touchAction: 'pan-y' }} {...tilt}>
          <div className="hm-halo" />
          <div className="absolute inset-4 rounded-full" style={{ boxShadow: '0 0 40px 4px rgb(var(--accent) / .45)' }} />
          <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full -rotate-90 overflow-visible" role="img" aria-label={`${pct}% of today's quests done`}>
            <circle cx="100" cy="100" r="92" fill="none" stroke="#ffffff14" strokeWidth="9" />
            <circle cx="100" cy="100" r="92" fill="none" stroke="rgb(var(--accent))" strokeWidth="9" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - pct}
              style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.3,1.3,.5,1)', opacity: pct ? 1 : 0 }} />
          </svg>
          <div style={{ clipPath: 'circle(50%)' }} className="absolute inset-5 rounded-full overflow-hidden flex items-center justify-center bg-black/50 border border-white/15">
            {hero ? <HeroArt hero={hero} className="ui-float w-full h-full" /> : <Warrior state={state} bare />}
          </div>
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 ui-go rounded-full px-4 py-1 font-display text-sm font-bold whitespace-nowrap">Level {levelOf(state)}</span>
        </div>
        <div className="font-display text-2xl font-bold text-white mt-4">{hero?.name || state.name || 'WARRIOR'}</div>
        <div className="text-xs text-slate-400">{state.activeTitle ? `${state.activeTitle} · ` : ''}{pct}% of today done</div>
      </section>

      <section className="flex justify-around">
        {[['streak', streakOf(state), 'Streak', '#fb7a3c'], ['xp', dailyXP(state), 'XP today', '#f2c14e'], ['shield', state.shields, 'Shields', '#3896ff']].map(([icon, value, label, color], i) => (
          <div key={label} className="text-center">
            <div className="hm-orb wob w-20 h-20 flex flex-col items-center justify-center" style={{ ...bubble(color), animationDelay: `${i * 0.4}s` }}>
              <Symbol name={icon} color={color} />
              <span className="font-display text-xl font-bold text-white leading-tight"><Count value={value} plus={icon === 'xp'} /></span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">{label}</div>
          </div>
        ))}
      </section>

      <BossBattle state={state} name={boss.name} hp={boss.dead ? 0 : boss.hp} max={boss.max} />

      {next ? (
        <section key={next.id} data-testid="next" className="ui-quest view-enter rounded-[28px] p-4 text-white">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 shrink-0 flex items-center justify-center" style={bubble('#ffffff')}>
              <AttrIcon attr={next.attribute} className="w-7 h-7" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-white/75">Up next · {next.slot}</div>
              <div className="font-display text-lg font-bold leading-tight">{next.title}</div>
              <div className="text-[11px] text-white/75 mt-1">{attr.short} · {next.difficulty}</div>
            </div>
            <div className="font-display text-2xl font-bold whitespace-nowrap">+{next.xp}<span className="text-xs"> XP</span></div>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <button onClick={(e) => complete(next.id, e.currentTarget)} className="ui-go ui-shine flex-1 py-3.5 rounded-2xl font-display font-bold tracking-widest active:scale-95 transition-transform">COMPLETE</button>
            {next.minutes > 0 && <TimerButton mission={next} {...timerProps} />}
          </div>
        </section>
      ) : (
        <section className="ui-panel rounded-[28px] p-6 flex flex-col items-center">
          <Symbol name={today.length ? 'trophy' : 'moon'} color="#f2c14e" className="w-12 h-12" />
          <div className="mt-3 font-display font-bold tracking-widest text-white">{today.length ? 'ALL QUESTS COMPLETE' : 'REST DAY'}</div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display text-base font-bold text-white">Daily quests · {doneCount(state)}/{today.length}</h2>
          <button onClick={onAdd} aria-label="Add Mission" className="ui-go px-4 py-2 rounded-full font-bold text-xs">+ Add</button>
        </div>
        <div className="space-y-2">
          {rest.map((m) => (
            <QuestCard key={m.id} mission={m} done={!!state.done[m.id]} onToggle={complete} timerProps={timerProps} />
          ))}
        </div>
        {rest.length > 0 && <p className="mt-2 text-center text-[11px] text-slate-400">Swipe a quest right to complete it</p>}
      </section>

    </div>
  );
}
