import { SHOW_OWNER } from '../lib/owner.js';

/* Add a new feature here: [page id, emoji, title, short text, colour]. */
const ITEMS = [
  ['profile', '🪪', 'Profile', 'Hero ID, avatars and backup', '#3896ff'],
  ['arena', '⚔️', 'Arena', 'See the top heroes in each stage', '#ff5a64'],
  ['chest', '🎁', 'Loot Chest', 'Open a free chest every day', '#ffc83d'],
  ['shop', '🛡️', 'Streak Shield Shop', 'Spend coins to protect your streak', '#a56bff'],
  ['about', 'ℹ️', 'About', 'How ASCEND works', '#2df0a0'],
];

// Owner button: controlled by the switch in lib/owner.js
if (SHOW_OWNER) ITEMS.push(['owner', '🛠️', 'Owner', 'Add heroes and titles', '#ffa63d']);

export default function More({ onOpen }) {
  return (
    <div className="ui-app view-enter space-y-3">
      <h2 className="font-display text-2xl font-bold text-white">More</h2>
      {ITEMS.map(([id, icon, title, text, color]) => (
        <button key={id} onClick={() => onOpen(id)} className="ui-card w-full rounded-3xl p-4 flex items-center gap-4 text-left" style={{ background: `linear-gradient(120deg, ${color}33, #0a1020 65%)`, border: `1px solid ${color}55` }}>
          <span className="w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center text-2xl" style={{ background: `${color}33`, boxShadow: `0 0 16px ${color}55` }}>{icon}</span>
          <span className="flex-1">
            <span className="block font-display font-bold text-white">{title}</span>
            <span className="block text-xs text-slate-300">{text}</span>
          </span>
          <span className="text-slate-400">›</span>
        </button>
      ))}
    </div>
  );
}