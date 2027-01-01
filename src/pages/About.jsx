import Icon from '../components/Icon.jsx';
const RULES = [
  ['✅', 'Finish missions', 'Each mission gives XP and builds a skill.', '#22e66b'],
  ['🧬', 'Evolve', 'Level up to unlock six warriors, from Novice to Legend.', '#a56bff'],
  ['👹', 'Fight the boss', 'A new boss every Monday. Stronger warriors deal more damage.', '#ff5a64'],
  ['💀', 'Do not skip', 'Missed missions cost XP and make the boss stronger.', '#b9c6de'],
  ['🔥', 'Keep your streak', 'Show up daily. Shields can save a missed day.', '#ffa63d'],
];

const CSS = `
.ab-in{animation:abIn .5s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes abIn{from{opacity:0;transform:translateX(-24px)}}
.ab-float{animation:abFloat 3s ease-in-out infinite}
@keyframes abFloat{50%{transform:translateY(-6px)}}
.reduced-motion .ab-in,.reduced-motion .ab-float{animation:none}
@media (prefers-reduced-motion:reduce){.ab-in,.ab-float{animation:none}}
`;

export default function About({ onBack }) {
  return (
    <div className="ui-app view-enter space-y-4">
      <style>{CSS}</style>
      <button onClick={onBack} className="ui-panel rounded-full px-4 py-2 text-xs text-slate-200">‹ Back</button>
      <section className="ui-panel rounded-3xl p-6 text-center">
        <div className="ab-float text-5xl"><Icon e="⚔" /></div>
        <div className="font-display text-4xl font-bold tracking-[0.2em] text-white mt-2">ASCEND</div>
        <div className="text-xs font-display tracking-[0.3em]" style={{ color: 'rgb(var(--accent))' }}>REAL LIFE RPG</div>
        <p className="text-sm text-slate-300 mt-2">Your real habits make your warrior stronger.</p>
      </section>
      <ol className="space-y-3">
        {RULES.map(([icon, title, text, color], i) => (
          <li key={title} className="ab-in relative flex items-center gap-3 rounded-3xl p-3" style={{ animationDelay: `${i * 90}ms`, background: `linear-gradient(120deg, ${color}33, #0a1020 65%)`, border: `1px solid ${color}55` }}>
            <span className="w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-3xl" style={{ background: `${color}33`, boxShadow: `0 0 18px ${color}55` }}><Icon e={icon} /></span>
            <div>
              <h3 className="font-display font-bold text-white">{title}</h3>
              <p className="text-xs text-slate-300">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-center text-[11px] text-slate-500">Your progress is saved on this device.</p>
    </div>
  );
}
