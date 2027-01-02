import { useState } from 'react';
import { supabase } from '../../cloud.js';
import { input, panel, useRows, when } from './useRows.js';

const VIEWS = { Waiting: ['pending'], Given: ['approved'], History: ['rejected', 'removed'] };

export default function OrdersTab({ notify }) {
  const [view, setView] = useState('Waiting');
  const [orders, reload] = useRows((db) => db.from('orders').select('*').order('created_at', { ascending: false }).limit(500));
  const [settings, reloadSettings] = useRows((db) => db.from('settings').select('*'));
  const upi = settings.find((s) => s.key === 'upi_id')?.value || '';
  const count = (name) => orders.filter((o) => VIEWS[name].includes(o.status)).length;
  const saveUpi = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('settings').upsert({ key: 'upi_id', value: e.target.upi.value.trim() });
    notify(error ? 'NOT SAVED' : 'SAVED');
    reloadSettings();
  };
  const change = async (question, status, match) => {
    if (!window.confirm(question)) return;
    const { error } = await match(supabase.from('orders').update({ status }));
    notify(error ? 'NOT SAVED' : 'SAVED');
    reload();
  };
  const one = (o) => (query) => query.eq('id', o.id);

  return (
    <>
      <form onSubmit={saveUpi} className={panel}>
        <label className="block text-xs text-slate-400">Your UPI ID<input key={upi} name="upi" defaultValue={upi} placeholder="name@bank" className={input} /></label>
        <button className="ui-go w-full py-2.5 rounded-xl text-xs font-bold">Save UPI ID</button>
      </form>
      <div className="flex gap-2">
        {Object.keys(VIEWS).map((name) => (
          <button key={name} onClick={() => setView(name)} className={`flex-1 py-2 rounded-xl text-xs font-bold ${view === name ? 'ui-go' : 'ui-panel text-slate-300'}`}>{name} ({count(name)})</button>
        ))}
      </div>
      {view === 'Given' && count('Given') > 0 && (
        <button onClick={() => change('Remove ALL given items from ALL users?', 'removed', (q) => q.eq('status', 'approved'))} className="w-full py-2.5 rounded-xl bg-red-500/15 text-red-300 text-xs font-bold">Remove all given items</button>
      )}
      {!count(view) && <p className="text-center text-xs text-slate-400">Nothing here.</p>}
      {orders.filter((o) => VIEWS[view].includes(o.status)).map((o) => (
        <div key={o.id} className={panel}>
          <div className="flex justify-between text-sm font-bold text-white"><span>{o.title}</span><span>₹{o.price}</span></div>
          <div className="text-[11px] text-slate-400 break-all">{o.email}, {when(o.created_at)}<br />Payment note: {o.code}. Item: {o.unlock || 'none'}. Status: {o.status}</div>
          {o.status === 'pending' && (
            <div className="flex gap-2">
              <button onClick={() => change(`Did ₹${o.price} with note ${o.code} reach your account?`, 'approved', one(o))} className="ui-go flex-1 py-2 rounded-xl text-xs font-bold">Approve</button>
              <button onClick={() => change('Reject this payment?', 'rejected', one(o))} className="flex-1 py-2 rounded-xl bg-red-500/15 text-red-300 text-xs font-bold">Reject</button>
            </div>
          )}
          {o.status === 'approved' && <button onClick={() => change(`Remove ${o.title} from ${o.email}?`, 'removed', one(o))} className="text-xs text-red-300">Remove item from user</button>}
        </div>
      ))}
    </>
  );
}
