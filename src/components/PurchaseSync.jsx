import { useEffect } from 'react';
import { currentUser } from '../cloud.js';
import { Result } from './LimitedOffer.jsx';
import { useRows } from './owner/useRows.js';

const DONE = 'ascend_removed';

// Runs on every page: gives approved items and takes back removed ones
export default function PurchaseSync({ state, onPatch }) {
  const [orders] = useRows(async (db) => {
    const user = await currentUser();
    return user ? db.from('orders').select('*').eq('uid', user.uid) : { data: [] };
  });

  useEffect(() => {
    const owned = state.owned || [];
    const approved = orders.filter((o) => o.status === 'approved' && o.unlock).map((o) => o.unlock);
    const done = JSON.parse(localStorage.getItem(DONE) || '[]');
    const removals = orders.filter((o) => o.status === 'removed' && !done.includes(o.id));
    const taken = removals.map((o) => o.unlock).filter((u) => u && !approved.includes(u));
    const next = [...new Set([...owned.filter((u) => !taken.includes(u)), ...approved])];
    const patch = {};
    if (next.length !== owned.length || next.some((u) => !owned.includes(u))) patch.owned = next;
    for (const id of taken) {
      const value = id.slice(id.indexOf(':') + 1);
      if (id.startsWith('hero:') && state.skin === value) patch.skin = null;
      if (id.startsWith('title:') && state.activeTitle === value) patch.activeTitle = null;
    }
    if (removals.length) localStorage.setItem(DONE, JSON.stringify([...done, ...removals.map((o) => o.id)]));
    if (Object.keys(patch).length) onPatch(patch);
  }, [orders, state.owned]);

  return <Result orders={orders} />;
}
