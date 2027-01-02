import { useState } from 'react';
import { input, panel, useRows, when } from './useRows.js';

export default function UsersTab() {
  const [users] = useRows((db) => db.from('profiles').select('*').order('last_seen', { ascending: false }).limit(1000));
  const [search, setSearch] = useState('');
  return (
    <div className={panel}>
      <input aria-label="Search users" placeholder="Search by email or name" value={search} onChange={(e) => setSearch(e.target.value)} className={input} />
      {users.filter((u) => `${u.email} ${u.name}`.toLowerCase().includes(search.toLowerCase())).map((u) => (
        <div key={u.uid} className="text-xs text-slate-300 break-all border-t border-white/10 pt-2">
          <div className="text-sm text-white">{u.name || u.email}</div>
          {u.email}<br />Joined {when(u.created_at)}, last seen {when(u.last_seen)}
        </div>
      ))}
    </div>
  );
}
