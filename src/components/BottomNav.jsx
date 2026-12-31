/* Bottom bar. "More" stays lit on every page that opens from it. */
const IN_MORE = ['more', 'profile', 'arena', 'about'];

const TABS = [
  ['home', 'Home', <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z" />],
  ['missions', 'Missions', <><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>],
  ['character', 'Character', <><path d="M12 2l7 4v6c0 5-3.5 9.5-7 10-3.5-.5-7-5-7-10V6z" /><circle cx="12" cy="10" r="2.2" /></>],
  ['stats', 'Stats', <><path d="M12 2l8 4.5v11L12 22l-8-4.5v-11z" /><path d="M12 22V12l8-5.500M12 12L4 6.500" /></>],
  ['more', 'More', <><rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" /></>],
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="glass-nav absolute bottom-0 inset-x-0 z-30 flex items-center justify-around px-2 pt-2 pb-4">
      {TABS.map(([id, label, icon]) => {
        const on = id === 'more' ? IN_MORE.includes(active) : active === id;
        return (
          <button key={id} onClick={() => onChange(id)} aria-current={on ? 'page' : undefined} className={`flex flex-col items-center gap-1 px-3 py-1 ${on ? 'text-emerald-glow' : 'text-slate-500'}`}>
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
            <span className="text-[10px] font-display tracking-widest uppercase">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}