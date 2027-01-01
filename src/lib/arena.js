/* Arena data, read from Supabase. */
import { currentUser, supabase } from '../cloud.js';
import { TIERS } from './constants.js';
import { levelOf, tierIndexOf, weekStart } from './game.js';
import { loadState } from './storage.js';

export const IS_SAMPLE = false;

export async function loadArena() {
  const user = await currentUser();
  if (!user) throw new Error('Sign in to enter the Arena');

  const state = loadState();
  const week = weekStart(state.today);

  // Put my own card on the board
  const { error } = await supabase.from('arena').upsert({
    uid: user.uid,
    week,
    tier: tierIndexOf(state),
    name: (state.name || 'WARRIOR').slice(0, 24),
    level: levelOf(state),
    week_xp: Object.entries(state.history).reduce((n, [day, xp]) => (day >= week ? n + xp : n), 0),
    title: state.activeTitle || null,
    skin: state.skin || null,
    frame: state.frame || null,
  });
  if (error) throw error;

  return Promise.all(TIERS.map(async (_, tier) => {
    const { data, count, error: readError } = await supabase
      .from('arena')
      .select('*', { count: 'exact' })
      .eq('week', week)
      .eq('tier', tier)
      .order('week_xp', { ascending: false })
      .limit(100);
    if (readError) throw readError;
    return {
      total: count ?? 0,
      // Arena.jsx adds my own row itself
      top: data.filter((p) => p.uid !== user.uid).map((p) => ({ ...p, id: p.uid, weekXP: p.week_xp })),
    };
  }));
}