const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  missions: 'M7 4h11v13a3 3 0 01-3 3H6a3 3 0 01-3-3h11V7M10 9h5M10 13h5',
  character: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8l1.2 2.6 2.8.3-2 2 .5 2.8-2.5-1.4-2.5 1.4.5-2.8-2-2 2.8-.3z',
  more: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
};

export default function BottomNav({ active, onChange, onAdd }) {
  const current = ICONS[active] ? active : 'more'; // sub pages belong to More
  const item = (id) => (
    <button key={id} onClick={() => onChange(id)} aria-label={id} aria-current={current === id ? 'page' : undefined} className="flex-1 h-14 flex flex-col items-center justify-center gap-1 active:scale-90 transition">
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: current === id ? 'rgb(var(--accent))' : '#8b95a8' }}><path d={ICONS[id]} /></svg>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: current === id ? 'rgb(var(--accent))' : 'transparent' }} />
    </button>
  );

  return (
    <nav className="absolute left-4 right-4 z-40 flex items-center rounded-full px-2 border border-white/10" style={{ bottom: 'calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)) + 10px)', background: '#121826e6', backdropFilter: 'blur(16px)', boxShadow: '0 12px 30px #0009' }}>
      {item('home')}
      {item('missions')}
      <button onClick={onAdd} aria-label="Add Mission" className="ui-go w-14 h-14 shrink-0 rounded-full text-3xl leading-none">+</button>
      {item('character')}
      {item('more')}
    </nav>
  );
}
