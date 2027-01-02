import { useEffect, useState } from 'react';
import { loginWithGoogle, logout, saveToCloud, watchUser } from '../cloud.js';
import { loadState } from '../lib/storage.js';

export default function Account() {
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => watchUser(setUser), []);

  const run = async (action) => {
    setBusy(true);
    setError('');
    setSaved('');
    try {
      await action();
    } catch (e) {
      console.error(e);
      setError(e.message || 'Something went wrong. Try again.');
    }
    setBusy(false);
  };

  return (
    <div className="ui-panel rounded-3xl p-4 space-y-2">
      <div className="text-xs text-slate-400 break-all">{user ? `Signed in as ${user.email}` : 'Not signed in'}</div>
      {user && (
        <button disabled={busy} onClick={() => run(async () => { await saveToCloud(loadState()); setSaved('Saved online'); })}
          className="ui-go w-full py-2.5 rounded-xl font-display text-xs font-bold tracking-wider disabled:opacity-40">
          Save online now
        </button>
      )}
      {saved && <div role="status" className="text-xs text-slate-300">{saved}</div>}
      {user ? (
        <button disabled={busy} onClick={() => { if (window.confirm('Log out?')) run(logout); }}
          className="w-full py-2.5 rounded-xl border border-red-500/35 bg-red-500/10 text-red-300 font-display text-xs font-bold tracking-wider disabled:opacity-40">
          Log out
        </button>
      ) : (
        <button disabled={busy} onClick={() => run(loginWithGoogle)}
          className="ui-go w-full py-2.5 rounded-xl font-display text-xs font-bold tracking-wider disabled:opacity-40">
          Sign in with Google
        </button>
      )}
      {error && <div role="alert" className="text-xs text-red-300">{error}</div>}
    </div>
  );
}