import { useRows } from './useRows.js';

export default function OverviewTab() {
  const [users] = useRows((db) => db.from('profiles').select('created_at,last_seen').limit(1000));
  const [orders] = useRows((db) => db.from('orders').select('status,price'));
  const start = new Date().setHours(0, 0, 0, 0);
  const stats = [
    ['Users', users.length],
    ['New today', users.filter((u) => Date.parse(u.created_at) >= start).length],
    ['Active today', users.filter((u) => Date.parse(u.last_seen) >= start).length],
    ['To approve', orders.filter((o) => o.status === 'pending').length],
    ['Approved sales', `₹${orders.filter((o) => o.status === 'approved').reduce((n, o) => n + o.price, 0)}`],
  ];
  return (
    <div className="grid grid-cols-2 gap-2 text-center">
      {stats.map(([label, n]) => (
        <div key={label} className="ui-panel rounded-2xl py-3">
          <div className="font-display text-2xl font-bold text-white">{n}</div>
          <div className="text-[11px] text-slate-400">{label}</div>
        </div>
      ))}
    </div>
  );
}
