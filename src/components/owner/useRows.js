import { useCallback, useEffect, useState } from 'react';
import { supabase, watchUser } from '../../cloud.js';

// Rows from Supabase, refreshed every 10 seconds
export function useRows(query) {
  const [rows, setRows] = useState([]);
  const load = useCallback(async () => {
    if (document.hidden) return;
    const { data, error } = await query(supabase);
    if (error) console.error(error);
    else setRows(data || []);
  }, []);
  useEffect(() => {
    const stop = watchUser(load);
    const timer = setInterval(load, 10000);
    return () => { stop(); clearInterval(timer); };
  }, [load]);
  return [rows, load];
}
export const when = (t) => new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const input = 'w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white';
export const panel = 'ui-panel rounded-3xl p-4 space-y-2';
