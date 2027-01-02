import { useEffect, useState } from 'react';
import { supabase } from '../../cloud.js';
import { DEFAULTS, TITLES, loadDoc } from '../Legal.jsx';

export default function LegalTab({ notify }) {
  const [id, setId] = useState('privacy');
  const [text, setText] = useState('');
  const [ready, setReady] = useState(false);
  const [requests, setRequests] = useState([]);
  const [problem, setProblem] = useState('');
  const fail = (e) => { console.error(e); setProblem(e.message || 'Something went wrong'); };

  useEffect(() => {
    let alive = true;
    setReady(false);
    // never fill the box with the draft when loading fails, or Save would replace your real text
    loadDoc(id).then((t) => { if (alive) { setText(t); setReady(true); setProblem(''); } }).catch(fail);
    return () => { alive = false; };
  }, [id]);

  const loadRequests = async () => {
    const { data, error } = await supabase.rpc('owner_deletions');
    if (error) throw error;
    setRequests(data);
  };
  useEffect(() => { loadRequests().catch(fail); }, []);

  const save = async () => {
    const { error } = await supabase.from('legal_docs').upsert({ id, body: text.trim() || DEFAULTS[id], updated_at: new Date().toISOString() });
    if (error) return fail(error);
    setProblem('');
    notify(`${TITLES[id].toUpperCase()} SAVED`);
  };
  const remove = async (r) => {
    if (!window.confirm(`Delete game data for ${r.email || r.uid}? This cannot be undone.`)) return;
    const { error } = await supabase.rpc('owner_delete_data', { p_uid: r.uid });
    if (error) return fail(error);
    loadRequests().catch(fail);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {Object.entries(TITLES).map(([key, title]) => (
          <button key={key} onClick={() => setId(key)} className={`flex-1 rounded-full py-2 text-xs font-bold ${id === key ? 'ui-go' : 'ui-panel text-slate-300'}`}>{title}</button>
        ))}
      </div>
      <textarea aria-label={TITLES[id]} value={ready ? text : 'Loading…'} disabled={!ready} onChange={(e) => setText(e.target.value)} rows={16} className="ui-panel w-full rounded-2xl p-3 text-sm text-white leading-relaxed outline-none" />
      <button onClick={save} disabled={!ready} className="ui-go w-full rounded-full py-2.5 font-bold disabled:opacity-40">Save {TITLES[id]}</button>
      {problem && <p role="alert" className="text-xs text-red-300">{problem}</p>}

      <h3 className="font-display text-lg font-bold text-white pt-2">Delete requests ({requests.length})</h3>
      {!requests.length && <p className="text-xs text-slate-400">No open requests.</p>}
      {requests.map((r) => (
        <div key={r.uid} className="ui-panel rounded-2xl p-3">
          <div className="text-sm font-bold text-white break-all">{r.email || r.uid}</div>
          <div className="text-[11px] text-slate-400">Asked on {new Date(r.requested_at).toLocaleDateString()} · ID {r.uid}</div>
          <button onClick={() => remove(r)} className="mt-2 w-full rounded-full py-2 text-xs font-bold text-red-300 bg-red-500/10">Delete game data</button>
        </div>
      ))}
      <p className="text-[11px] text-slate-500">After this, also delete their cloud save, support and order rows in Supabase, and the user in Firebase Authentication.</p>
    </div>
  );
}
