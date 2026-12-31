const RULES = [
  ['✅', 'Finish missions', 'Each mission gives XP and builds a skill.'],
  ['🧬', 'Evolve', 'Level up to unlock six warriors, from Novice to Legend.'],
  ['👹', 'Fight the boss', 'A new boss every Monday. Stronger warriors deal more damage.'],
  ['💀', 'Do not skip', 'Missed missions cost XP and make the boss stronger.'],
  ['🔥', 'Keep your streak', 'Show up daily. Shields can save a missed day.'],
];

export default function About({ onBack }) {
  return (
    <div className="view-enter space-y-3">
      <button onClick={onBack} className="text-xs text-slate-400">‹ Back</button>
      <section className="glass-card-emerald rounded-2xl p-5 text-center">
        <div className="font-display text-3xl font-bold tracking-[0.2em] text-white">ASCEND</div>
        <div className="text-[11px] font-display tracking-[0.3em] text-emerald-glow">REAL LIFE RPG</div>
        <p className="text-xs text-slate-300 mt-2">Your real habits make your warrior stronger.</p>
      </section>
      {RULES.map(([icon, title, text]) => (
        <section key={title} className="glass-card rounded-2xl p-4 flex gap-3">
          <span className="text-2xl">{icon}</span>
          <div>
            <h3 className="font-display font-bold tracking-wider text-white">{title}</h3>
            <p className="text-[11px] text-slate-400">{text}</p>
          </div>
        </section>
      ))}
      <p className="text-center text-[10px] text-slate-500 pt-2">Your progress is saved on this device.</p>
    </div>
  );
}
