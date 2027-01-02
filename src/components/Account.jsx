import { useEffect, useState } from 'react';
import { loginWithGoogle, logout, watchUser } from '../cloud.js';

export default function Account() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => watchUser(setUser), []);
  const run = (action) => { setError(''); action().catch((e) => setError(e.message)); };

  return (
    <div className="ui-panel rounded-3xl p-4 space-y-2">
      <div className="text-xs text-slate-400 break-all">{user ? `Signed in as ${user.email}. Progress saves automatically.` : 'Not signed in'}</div>
      <button onClick={() => { if (!user) run(loginWithGoogle); else if (window.confirm('Log out?')) run(logout); }}
        className={`w-full py-2.5 rounded-xl font-display text-xs font-bold ${user ? 'border border-red-500/35 bg-red-500/10 text-red-300' : 'ui-go'}`}>
        {user ? 'Log out' : 'Sign in with Google'}
      </button>
      {error && <div role="alert" className="text-xs text-red-300">{error}</div>}
    </div>
  );
}
