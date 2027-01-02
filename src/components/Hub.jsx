import { currentUser, supabase, watchUser } from '../cloud.js';
import '../lib/autosave.js';

export { LimitedBanner } from './LimitedOffer.jsx';

async function track(user) {
  if (!user?.email) return;
  const { error } = await supabase.from('profiles').upsert({ uid: user.uid, email: user.email, name: user.displayName, last_seen: new Date().toISOString() });
  if (error) console.error(error);
}
watchUser(track);
document.addEventListener('visibilitychange', async () => { if (!document.hidden) track(await currentUser()); });
