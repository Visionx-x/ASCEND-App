export const ATTR_META = {
  STRENGTH: { short: 'STR', color: '#10B981', desc: 'Gym and physical training' },
  STAMINA: { short: 'STA', color: '#2DD4BF', desc: 'Consistency and endurance' },
  INTELLIGENCE: { short: 'INT', color: '#8B5CF6', desc: 'Coding, studying & problem-solving' },
  DISCIPLINE: { short: 'DIS', color: '#D4AF37', desc: 'Completing commitments' },
  FOCUS: { short: 'FOC', color: '#94A3B8', desc: 'Deep work without distractions' },
  WISDOM: { short: 'WIS', color: '#F59E0B', desc: 'Learning, reflection & decisions' },
};

export const DIFF_STYLES = {
  Easy: 'bg-slate-500/15 text-slate-300 border-slate-400/30',
  Medium: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Hard: 'bg-purple-500/15 text-purple-300 border-purple-400/30',
  Elite: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
};

export const TITLES = ['THE RISING WARRIOR', 'DISCIPLINED BUILDER', 'IRON VANGUARD', 'SHADOW ARCHITECT', 'SOVEREIGN MIND'];

export const TIERS = [
  { tier: 'I', name: 'Novice', minLevel: 1, color: '#94A3B8' },
  { tier: 'II', name: 'Rising Warrior', minLevel: 10, color: '#10B981' },
  { tier: 'III', name: 'Ascended', minLevel: 15, color: '#8B5CF6' },
  { tier: 'IV', name: 'Sovereign', minLevel: 20, color: '#D4AF37' },
  { tier: 'V',  name: 'Titan',     minLevel: 30, color: '#FF4D4D' },  
  { tier: 'VI', name: 'Legend', minLevel: 40, color: '#00FF9C' },
];

export const SLOTS = ['Morning', 'Work', 'Night'];
export const AVATARS = ['🎧', '⚔️', '⚡', '👑', '🔨', '🛡️'];
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]; // Sunday first
export const BOSSES = ['The Procrastinator', 'Sloth Titan', 'Doomscroll Hydra', 'The Snooze Wraith'];
export const BOSS_HP = 1000;

const m = (id, title, xp, difficulty, attribute, slot, minutes = 0) => ({ id, title, xp, difficulty, attribute, slot, minutes, days: ALL_DAYS, isDefault: true });
export const DEFAULT_MISSIONS = [
  m('m1', 'Morning workout', 40, 'Medium', 'STRENGTH', 'Morning'),
  m('m2', 'Python coding', 50, 'Hard', 'INTELLIGENCE', 'Work'),
  m('m3', 'Read 10 pages', 25, 'Easy', 'WISDOM', 'Night'),
  m('m4', 'Drink enough water', 15, 'Easy', 'STAMINA', 'Night'),
  m('m5', 'Complete daily discipline challenge', 35, 'Medium', 'DISCIPLINE', 'Morning'),
  m('m6', '90m Deep Work Session', 45, 'Hard', 'FOCUS', 'Work', 90),
];
