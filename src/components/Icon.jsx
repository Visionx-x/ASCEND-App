/* One icon set for the whole app. The emoji is only used as the name, so saved avatars still work. */
const star = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.200 9.500l6.100-.9z';
const shield = 'M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6z';
const medal = 'M8 2l4 7 4-7M12 9a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM12 13v5';
const ICONS = {
  '🏆': ['#f7c04a', 'M7 3h10v6a5 5 0 01-10 0zM7 5H3v2a4 4 0 004 4M17 5h4v2a4 4 0 01-4 4M12 14v4M8 21h8l-1-3H9z'],
  '🔥': ['#ff8a3d', 'M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 3 3 5 2-2 2-6 1-10z'],
  '⚡': ['#4fd8ff', 'M13 2L4 14h6l-1 8 10-13h-6z'],
  '🛡': ['#a98bff', shield],
  '🎁': ['#f7c04a', 'M4 10h16v11H4zM3 7h18v3H3zM12 7v14M12 7C7 7 6 2 9 2s3 5 3 5 0-5 3-5 2 5-3 5z'],
  '⚔': ['#ff6b78', 'M4 3h4l11 11-3 3L5 6zM20 3h-4L5 14l3 3L19 6zM6 16l-3 4 1 1 4-3M18 16l3 4-1 1-4-3'],
  '📊': ['#4fd8ff', 'M4 21V11h4v10zM10 21V3h4v18zM16 21v-7h4v7z'],
  'ℹ': ['#3ee0d0', 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7v.5'],
  '🛠': ['#ffb14a', 'M14 4a5 5 0 006 6l-3 2-3-1-9 10-3-3 10-9-1-3z'],
  '🌙': ['#b9c6ff', 'M20 15A9 9 0 119 3a7 7 0 0011 12z'],
  '🎧': ['#6cc4ff', 'M4 15v-3a8 8 0 0116 0v3M4 14h4v7H4zM16 14h4v7h-4z'],
  '👑': ['#f7c04a', 'M3 7l5 4 4-7 4 7 5-4-2 12H5z'],
  '🔨': ['#ff6b78', 'M3 7l4-4 9 3-6 8zM12 11l8 9-2 2-8-9'],
  '🥇': ['#f7c04a', medal],
  '🥈': ['#cbd5e1', medal],
  '🥉': ['#d48a54', medal],
  '✅': ['#3ee08a', 'M12 3a9 9 0 100 18 9 9 0 000-18zM8 12l3 3 5-6'],
  '🧬': ['#a98bff', 'M7 2c0 8 10 12 10 20M17 2c0 8-10 12-10 20M8 6h8M9 12h6M8 18h8'],
  '👹': ['#ff6b78', 'M5 8L3 2l6 3h6l6-3-2 6v7l-7 7-7-7zM8 11l3 2M16 11l-3 2M9 17h6'],
  '💀': ['#cbd5e1', 'M12 3a8 8 0 00-5 14v4h10v-4a8 8 0 00-5-14zM9 11v1M15 11v1M10 21v-3M14 21v-3'],
  '🪙': ['#f7c04a', 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7l4 5-4 5-4-5z'],
  '📤': ['#fff', 'M12 16V3M7 8l5-5 5 5M4 13v8h16v-8'],
  '🔒': ['#94a3b8', 'M6 11h12v10H6zM8 11V8a4 4 0 018 0v3M12 15v2'],
  '🎯': ['#f7c04a', 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12h.1'],
  '⏰': ['#ffb14a', 'M12 5a8 8 0 100 16 8 8 0 000-16zM12 9v4l3 2M3 6l4-3M21 6l-4-3'],
  '🔔': ['#f7c04a', 'M6 17v-6a6 6 0 0112 0v6l2 2H4zM10 22h4'],
  '🔕': ['#94a3b8', 'M6 17v-6a6 6 0 0112 0v6l2 2H4zM10 22h4M3 3l18 18'],
  '🔐': ['#3ee08a', 'M6 11h12v10H6zM8 11V8a4 4 0 018 0v3M12 15v2'],
  '☠': ['#ff6b78', 'M12 3a8 8 0 00-5 14v4h10v-4a8 8 0 00-5-14zM9 11v1M15 11v1'],
};

export default function Icon({ e, className = '' }) {
  const [color, d] = ICONS[String(e).replace('\uFE0F', '')] ?? ['currentColor', star];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`inline-block w-[1em] h-[1em] align-[-0.125em] ${className}`} style={{ filter: `drop-shadow(0 0 .15em ${color}99)` }}>
      <path d={d} fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
