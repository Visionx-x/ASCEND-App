import { useEffect, useState } from 'react';
import { IS_SAMPLE, loadArena } from '../lib/arena.js';
import { TIERS } from '../lib/constants.js';
import { levelOf, tierIndexOf, weekStart } from '../lib/game.js';

const EMOJIS = ['🎧', '⚔️', '⚡', '👑', '🔨', '🛡️'];
const MEDALS = ['🥇', '🥈', '🥉'];

export default function Arena({ state }) {
  const mine = tierIndexOf(state);
  const [picked, setPicked] = useState(mine);
  const [stages, setStages] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadArena().then(setStages).catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="text-center text-sm text-slate-400 py-10">The Arena could not load. Try again later.</p>;
  if (!stages) return <p className="text-center text-sm text-slate-400 py-10">Entering the Arena…</p>;

  const start = weekStart(state.today);
  const me = {
    id: 'me',
    name: state.name || 'WARRIOR',
    level: levelOf(state),
    weekXP: Object.entries(state.history).reduce((n, [day, xp]) => (day >= start ? n + xp : n), 0),
  };
  const stage = stages[picked];
  const ranked = (picked === mine ? [...stage.top, me] : stage.top).slice().sort((a, b) => b.weekXP - a.weekXP);
  const myRank = ranked.findIndex((p) => p.id === 'me') + 1;
  const total = stages.reduce((n, s) => n + s.total, 0);

  return (
    <div className="view-enter space-y-4">
      <section className="glass-card-emerald rounded-2xl p-5 text-center">
        <div className="text-[10px] font-display tracking-[0.3em] text-emerald-glow">⚔️ THE ARENA</div>
        <div className="font-display text-4xl font-bold text-white mt-1">{total}</div>
        <div className="text-[11px] text-slate-400">heroes fighting this week</div>
        {IS_SAMPLE && <div className="mt-2 inline-block rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-[10px] font-display tracking-widest text-gold">PREVIEW · SAMPLE PLAYERS</div>}
      </section>

      <section className="grid grid-cols-3 gap-2">
        {TIERS.map((t, i) => (
          <button key={t.tier} onClick={() => setPicked(i)} aria-pressed={picked === i} className="glass-card rounded-2xl py-3 text-center active:scale-95 transition"
            style={picked === i ? { borderColor: t.color, boxShadow: `0 0 16px ${t.color}66` } : undefined}>
            <div className="text-2xl">{EMOJIS[i]}</div>
            <div className="text-[10px] font-display font-bold tracking-wider" style={{ color: t.color }}>{t.name}</div>
            <div className="text-[10px] text-slate-500">{stages[i].total} heroes{i === mine ? ' · YOU' : ''}</div>
          </button>
        ))}
      </section>

      <section className="glass-card rounded-2xl p-4">
        <h3 className="font-display text-xs font-bold tracking-[0.2em] uppercase text-slate-300 mb-3">Top {TIERS[picked].name} · this week</h3>
        <ol className="space-y-2">
          {ranked.map((p, i) => (
            <li key={p.id} className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${p.id === 'me' ? 'border-emerald-glow bg-emerald-accent/15' : 'border-white/10'}`}>
              <span className="w-7 text-center font-display font-bold text-slate-400">{MEDALS[i] || i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-white truncate">{p.name}{p.id === 'me' ? ' (you)' : ''}</div>
                <div className="text-[10px] text-slate-500">Level {p.level}</div>
              </div>
              <span className="text-xs font-grotesk font-semibold text-gold">{p.weekXP} XP</span>
            </li>
          ))}
        </ol>
        {picked === mine && <p className="mt-3 text-center text-[11px] text-slate-400">{myRank === 1 ? 'You lead your stage. Defend it!' : `${ranked[myRank - 2].weekXP - me.weekXP + 1} XP more to move up.`}</p>}
      </section>
    </div>
  );
}
