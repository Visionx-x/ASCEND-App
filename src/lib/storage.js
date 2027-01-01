import { Preferences } from '@capacitor/preferences';
import { initialState, rollover, unlockAchievements } from './game.js';
import { DEFAULT_MISSIONS } from './constants.js';

const KEY = 'ascend_rpg_state_v2';
let cache = null; // the save read from the phone before the app starts
let queue = Promise.resolve(); // keeps writes in order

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

// Call once before the first render. Older saves in localStorage are picked up too.
export async function initStorage() {
  try {
    cache = (await Preferences.get({ key: KEY })).value;
  } catch {
    cache = null;
  }
}

export function loadState() {
  let raw = cache;
  try {
    raw = raw || localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch {
    // keep a copy of an unreadable save, so it can still be recovered
    if (raw) Preferences.set({ key: `${KEY}_broken`, value: raw }).catch(() => {});
  }
  return unlockAchievements(initialState());
}

export function saveState(state) {
  const value = JSON.stringify(state);
  cache = value;
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // storage full or blocked: Preferences still gets it
  }
  queue = queue.then(() => Preferences.set({ key: KEY, value })).catch(() => {});
}

/* Backups carry a check code, so hand-edited ones are refused.
   This stops casual cheating only: real protection needs a server. */
function checkCode(text) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (const ch of `ascend:${text}`) {
    const c = ch.codePointAt(0);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  return `${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}`;
}

export const makeBackup = (state) => {
  const data = JSON.stringify(state);
  return JSON.stringify({ app: 'ascend', data, code: checkCode(data) });
};

export function readBackup(text) {
  const box = JSON.parse(text.trim());
  if (box.app === 'ascend' && box.code === checkCode(box.data)) return migrate(JSON.parse(box.data));
  // old backups without a code are accepted only while developing
  if (import.meta.env?.DEV && !box.app) return migrate(box);
  throw new Error('Backup was changed');
}
