// All game rules live here as pure functions: (state, input) => new state.
import { ALL_DAYS, BOSSES, BOSS_HP, DEFAULT_MISSIONS, TIERS } from './constants.js';

export const XP_PER_LEVEL = 250;

// Boss and penalty rules
export const BOSS_SHARE = 0.8; // boss HP = this share of the week's planned XP
export const BOSS_MIN_HP = 300;
export const PENALTY = 0.5; // share of a missed mission's XP that is lost
export const MAX_DAILY_LOSS = XP_PER_LEVEL; // never more than one level per day
export const MAX_MISSED_DAYS = 3; // a long break is only charged for 3 days

// Boss damage per XP for each warrior, in the same order as TIERS
export const TIER_DAMAGE = [1, 1.1, 1.2, 1.35, 1.5, 1.75];
export const tierIndexOf = (s) => Math.max(0, TIERS.filter((t) => levelOf(s) >= t.minLevel).length - 1);
export const damageBoost = (s) => TIER_DAMAGE[tierIndexOf(s)] || 1;

export function dayKey(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function shiftDay(key, delta) {
  const [y, mo, d] = key.split('-').map(Number);
  return dayKey(new Date(y, mo - 1, d + delta));
}

export function initialState(today = dayKey()) {
  const demoXP = [140, 185, 160, 210, 195, 230];
  const history = {};
  demoXP.forEach((xp, i) => { history[shiftDay(today, i - 6)] = xp; });
  const attr = (level, xp, count) => ({ points: level * 100 + xp, count });
  return {
    bonus: {}, // day -> extra boss damage from the warrior
    bosses: {}, // week start -> { base, power }
    laugh: null, // { xp, count } waiting to be shown
    penaltyFrom: shiftDay(today, 1), // the first day is free
    // Level 12 with 145/250 XP, matching the original starter profile
    levelXP: 11 * XP_PER_LEVEL + 145,
    totalXP: 2450,
    baseStreak: 14, // consecutive active days up to yesterday
    today,
    done: {}, // missionId -> what was awarded, so undo is exact
    history, // day -> XP earned
    activeTitle: 'THE RISING WARRIOR',
    name: 'WARRIOR',
    avatar: '⚔️',
    reminder: { on: false, time: '20:00' },
    shields: 1,
    completions: 94, // lifetime total, matches the attribute activity counts
    unlocked: null, // achievement ids; null until first check
    earlyBird: true,
    timer: null, // { id, endsAt }
    missions: DEFAULT_MISSIONS,
    attributes: {
      STRENGTH: attr(11, 62, 14),
      STAMINA: attr(10, 45, 19),
      INTELLIGENCE: attr(13, 78, 22),
      DISCIPLINE: attr(12, 54, 16),
      FOCUS: attr(11, 70, 12),
      WISDOM: attr(10, 38, 11),
    },
    settings: { ambientParticles: true, hapticVisuals: true, reducedMotion: false, soundFx: true },
  };
}

export const levelOf = (s) => Math.floor(s.levelXP / XP_PER_LEVEL) + 1;
export const levelProgress = (s) => s.levelXP % XP_PER_LEVEL;
export const dailyXP = (s) => s.history[s.today] || 0;
export const streakOf = (s) => s.baseStreak + (dailyXP(s) > 0 ? 1 : 0);
export const weekday = (key) => {
  const [y, mo, d] = key.split('-').map(Number);
  return new Date(y, mo - 1, d).getDay();
};
export const scheduledOn = (m, key) => (m.days || ALL_DAYS).includes(weekday(key));
export const todaysMissions = (s) => s.missions.filter((m) => s.done[m.id] || scheduledOn(m, s.today));
export const doneCount = (s) => todaysMissions(s).filter((m) => s.done[m.id]).length;
export const completionPct = (s) => {
  const total = todaysMissions(s).length;
  return total ? Math.round((doneCount(s) / total) * 100) : 0;
};
export const attrLevel = (s, key) => Math.floor(s.attributes[key].points / 100);

// Weeks run Monday to Sunday. Boss damage is simply the XP earned that week.
export const weekStart = (key) => shiftDay(key, -((weekday(key) + 6) % 7));
const weekXP = (s, start) => Array.from({ length: 7 }, (_, i) => s.history[shiftDay(start, i)] || 0).reduce((a, b) => a + b, 0);

// XP planned for the week that begins on `start`
const plannedXP = (s, start) => Array.from({ length: 7 }, (_, i) => shiftDay(start, i))
  .reduce((sum, day) => sum + s.missions.filter((m) => scheduledOn(m, day)).reduce((n, m) => n + Number(m.xp || 0), 0), 0);

function bossHP(s, start) {
  const saved = s.bosses?.[start];
  const planned = Math.max(BOSS_MIN_HP, Math.round((plannedXP(s, start) * BOSS_SHARE) / 10) * 10);
  return { base: Math.max(saved?.base || 0, planned), power: saved?.power || 0 };
}

// Remember this week's boss size, so removing missions cannot shrink it
function sealBoss(s) {
  const start = weekStart(s.today);
  return { ...s, bosses: { ...s.bosses, [start]: bossHP(s, start) } };
}

// XP earned that week plus the warrior's extra damage
const weekDamage = (s, start) => weekXP(s, start) + Array.from({ length: 7 }, (_, i) => s.bonus?.[shiftDay(start, i)] || 0).reduce((a, b) => a + b, 0);

export function bossOf(s) {
  const start = weekStart(s.today);
  const damage = weekDamage(s, start);
  const [y, mo, d] = start.split('-').map(Number);
  const week = Math.floor(Date.UTC(y, mo - 1, d) / 6048e5);
  const { base, power } = bossHP(s, start);
  const max = base + power;
  return { name: BOSSES[week % BOSSES.length], hp: Math.max(0, max - damage), max, power, dead: damage >= max };
}

// Weeks from before this update keep the old fixed HP
export const bossesBeaten = (s) => [...new Set(Object.keys(s.history).map(weekStart))].filter((w) => {
  const boss = s.bosses?.[w];
  return weekDamage(s, w) >= (boss ? boss.base + boss.power : BOSS_HP);
}).length;

export const ACHIEVEMENTS = [
  { id: 'streak7', title: '7-Day Iron Streak', desc: 'Reach a 7-day streak', rarity: 'Emerald', goal: 7, value: streakOf },
  { id: 'coder', title: 'Deep Coder', desc: 'Log 10 intelligence sessions', rarity: 'Purple', goal: 10, value: (s) => s.attributes.INTELLIGENCE.count },
  { id: 'early', title: 'Dawn Vanguard', desc: 'Strength mission before 8 AM', rarity: 'Gold', goal: 1, value: (s) => (s.earlyBird ? 1 : 0) },
  { id: 'boss', title: 'Boss Slayer', desc: 'Defeat a weekly boss', rarity: 'Gold', goal: 1, value: bossesBeaten },
  { id: 'century', title: 'Centurion', desc: 'Complete 100 missions', rarity: 'Silver', goal: 100, value: (s) => s.completions },
  { id: 'focus100', title: 'Flow Sovereign', desc: 'Reach Level 15 in Focus', rarity: 'Silver', goal: 15, value: (s) => attrLevel(s, 'FOCUS') },
];

// Returns the same state if nothing new was earned
export function unlockAchievements(s) {
  const have = s.unlocked || [];
  const fresh = ACHIEVEMENTS.filter((a) => !have.includes(a.id) && a.value(s) >= a.goal).map((a) => a.id);
  return fresh.length || !s.unlocked ? { ...s, unlocked: [...have, ...fresh] } : s;
}


export const lastSevenDays = (s) =>
  Array.from({ length: 7 }, (_, i) => {
    const key = shiftDay(s.today, i - 6);
    return { key, xp: s.history[key] || 0 };
  });

// Share of the last 7 days (including today) with any XP earned
export const weeklyConsistency = (s) => Math.round((lastSevenDays(s).filter((d) => d.xp > 0).length / 7) * 100);

export function rankFor(level) {
  if (level >= 20) return 'RANK S · SOVEREIGN';
  if (level >= 16) return 'RANK A · ASCENDED';
  if (level >= 10) return 'RANK B+ · VANGUARD';
  if (level >= 6) return 'RANK C · BUILDER';
  return 'RANK D · INITIATE';
}

// Start a new day: clear completions, then settle streak and shields
export function rollover(s, today = dayKey()) {
  if (today <= s.today) return s;
  let streak = s.baseStreak;
  let shields = s.shields;
  let lost = 0;
  let missed = 0;
  let charged = 0;
  const missedLog = [...(s.missedLog || [])];
  for (let day = s.today; day < today; day = shiftDay(day, 1)) {
    // Missions that were due and not done. Ones added that same day are not punished.
    const skipped = s.missions.filter((m) => {
      const added = /^c_(\d+)$/.exec(m.id);
      return scheduledOn(m, day) && !(day === s.today && s.done[m.id]) && !(added && dayKey(new Date(Number(added[1]))) >= day);
    });
    if (day >= s.penaltyFrom && skipped.length && charged < MAX_MISSED_DAYS) {
      const xp = skipped.reduce((n, m) => n + Number(m.xp || 0), 0);
      lost += Math.min(MAX_DAILY_LOSS, Math.round(xp * PENALTY));
      missed += skipped.length;
      charged += 1;
      missedLog.push({ day, names: skipped.map((m) => m.title), xp: Math.min(MAX_DAILY_LOSS, Math.round(xp * PENALTY)) });
    }
    if ((s.history[day] || 0) > 0) {
      streak += 1;
      if (streak % 7 === 0) shields = Math.min(3, shields + 1);
    } else if (streak > 0 && s.missions.some((m) => scheduledOn(m, day))) {
      // rest days with nothing scheduled never break a streak
      if (shields > 0) shields -= 1;
      else streak = 0;
    }
  }
  const next = { ...s, today, done: {}, baseStreak: streak, shields, missedLog: missedLog.slice(-7) };
  if (!lost) return sealBoss(next);
  // The lost XP makes this week's boss stronger
  const start = weekStart(today);
  const boss = bossHP(next, start);
  return {
    ...next,
    levelXP: Math.max(0, s.levelXP - lost),
    totalXP: Math.max(0, s.totalXP - lost),
    bosses: { ...s.bosses, [start]: { ...boss, power: boss.power + lost } },
    laugh: { xp: lost + (s.laugh?.xp || 0), count: missed + (s.laugh?.count || 0) },
  };
}

export function toggleMission(s, id, hour = new Date().getHours()) {
  const mission = s.missions.find((m) => m.id === id);
  if (!mission) return s;
  s = sealBoss(s);
  const prev = s.done[id];
  const award = prev || { bonus: Math.round(mission.xp * (damageBoost(s) - 1)), xp: mission.xp, points: Math.max(12, Math.round(mission.xp * 0.65)), attribute: mission.attribute };
  const sign = prev ? -1 : 1;
  const done = { ...s.done };
  if (prev) delete done[id];
  else done[id] = award;
  const a = s.attributes[award.attribute];
  return {
    ...s,
    done,
    completions: s.completions + sign,
    earlyBird: s.earlyBird || (!prev && mission.attribute === 'STRENGTH' && hour < 8),
    timer: s.timer?.id === id ? null : s.timer,
    levelXP: s.levelXP + sign * award.xp,
    totalXP: s.totalXP + sign * award.xp,
    bonus: { ...s.bonus, [s.today]: (s.bonus?.[s.today] || 0) + sign * (award.bonus || 0) },
    history: { ...s.history, [s.today]: dailyXP(s) + sign * award.xp },
    attributes: { ...s.attributes, [award.attribute]: { points: a.points + sign * award.points, count: a.count + sign } },
  };
}

// Adds a mission, or updates it when data has an id
export const saveMission = (s, data) => ({
  ...s,
  missions: data.id
    ? s.missions.map((m) => (m.id === data.id ? { ...m, ...data } : m))
    : [{ ...data, id: `c_${Date.now()}`, isDefault: false }, ...s.missions],
});

// XP already earned stays earned when a mission is deleted
export function deleteMission(s, id) {
  s = sealBoss(s);
  const done = { ...s.done };
  delete done[id];
  return { ...s, done, timer: s.timer?.id === id ? null : s.timer, missions: s.missions.filter((m) => m.id !== id) };
}

export const startTimer = (s, m, now = Date.now()) => ({ ...s, timer: { id: m.id, endsAt: now + m.minutes * 60000 } });

// Level 1 with no history, for real use
export function freshState(today = dayKey()) {
  const base = initialState(today);
  const attributes = Object.fromEntries(Object.keys(base.attributes).map((k) => [k, { points: 100, count: 0 }]));
  return { ...base, attributes, levelXP: 0, totalXP: 0, baseStreak: 0, history: {}, bonus: {}, shields: 0, completions: 0, earlyBird: false, unlocked: [] };
}