import { initialState, rollover, unlockAchievements } from './game.js';
import { DEFAULT_MISSIONS } from './constants.js';

const KEY = 'ascend_rpg_state_v2';

// Also upgrades saves made by the earlier version, and checks backups
export function migrate(saved) {
  if (!saved || !Array.isArray(saved.missions) || !saved.attributes) throw new Error('Not an ASCEND save');
  const base = initialState();
  const missions = saved.missions.map((m) => {
    const def = DEFAULT_MISSIONS.find((d) => d.id === m.id);
    return { slot: 'Work', minutes: 0, days: base.missions[0].days, ...def, ...m };
  });
  const completions = saved.completions ?? Object.values(saved.attributes).reduce((n, a) => n + a.count, 0);
  return unlockAchievements(rollover({ ...base, earlyBird: false, ...saved, missions, completions }));
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch {
    // unreadable save: start fresh
  }
  return unlockAchievements(initialState());
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked
  }
}
