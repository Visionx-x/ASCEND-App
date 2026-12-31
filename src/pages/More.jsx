/* Add a new feature here: [page id, emoji, title, short text]. No page id means "coming soon". */
const ITEMS = [
  ['profile', '🪪', 'Profile', 'Hero ID, avatars and backup'],
  ['arena', '⚔️', 'Arena', 'See the top heroes in each stage'],
  ['about', 'ℹ️', 'About', 'How ASCEND works'],
  [null, '🎁', 'Loot Chest', 'Coming soon'],
  [null, '🛡️', 'Streak Shield Shop', 'Coming soon'],
];

export default function More({ onOpen }) {
  return (
    <div className="view-enter space-y-3">
      <h2 className="font-display text-xl font-bold tracking-wider text-white">MORE</h2>
      {ITEMS.map(([id, icon, title, text]) => (
        <button key={title} disabled={!id} onClick={() => onOpen(id)} className="w-full glass-card rounded-2xl p-4 flex items-center gap-4 text-left active:scale-[0.98] transition disabled:opacity-45">
          <span className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-accent/15 border border-emerald-accent/30 flex items-center justify-center text-2xl">{icon}</span>
          <span className="flex-1">
            <span className="block font-display font-bold tracking-wider text-white">{title}</span>
            <span className="block text-[11px] text-slate-400">{text}</span>
          </span>
          <span className="text-slate-500">{id ? '›' : '🔒'}</span>
        </button>
      ))}
    </div>
  );
}
