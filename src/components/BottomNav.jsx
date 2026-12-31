import { NavIcon } from './Icons.jsx';

const TABS = ['home', 'missions', 'character', 'stats', 'profile'];

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="glass-nav safe-bottom absolute bottom-0 inset-x-0 z-30 px-2 pt-2 flex items-center justify-around">
      {TABS.map((tab) => (
        <button key={tab} onClick={() => onChange(tab)} className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl transition ${active === tab ? 'text-emerald-glow glow-emerald-text' : 'text-slate-500'}`}>
          <NavIcon tab={tab} />
          <span className="text-[10px] font-display tracking-widest uppercase">{tab}</span>
        </button>
      ))}
    </nav>
  );
}
