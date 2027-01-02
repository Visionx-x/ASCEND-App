import { useCallback, useEffect, useState } from 'react';
import { currentUser, supabase, watchUser } from '../cloud.js';

const input = 'flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white';
const send = 'ui-go px-4 rounded-xl text-xs font-bold disabled:opacity-40';

// All support rows I am allowed to see, refreshed every 10 seconds
export function useSupport(onlyMine) {
  const [rows, setRows] = useState([]);
  const load = useCallback(async () => {
    if (document.hidden) return;
    const user = await currentUser();
    if (!user) return setRows([]);
    let query = supabase.from('support').select('*').order('created_at', { ascending: false }).limit(500);
    if (onlyMine) query = query.eq('uid', user.uid);
    const { data, error } = await query;
    if (error) console.error(error);
    else setRows(data.reverse());
  }, [onlyMine]);
  useEffect(() => {
    const stop = watchUser(load);
    const timer = setInterval(load, 10000);
    return () => { stop(); clearInterval(timer); };
  }, [load]);
  return [rows, load];
}

const threadsOf = (rows) => Object.values(rows.reduce((all, m) => {
  (all[m.uid] ||= []).push(m);
  return all;
}, {})).sort((a, b) => b.at(-1).created_at.localeCompare(a.at(-1).created_at));
const isWaiting = (t) => !t.at(-1).from_owner && !t.at(-1).reply;
export const waitingCount = (rows) => threadsOf(rows).filter(isWaiting).length;

function Bubbles({ rows, owner }) {
  const bubble = (key, mine, text) => (
    <div key={key} className={`max-w-[85%] w-fit rounded-2xl px-3 py-2 text-sm text-white break-words ${mine ? 'ml-auto bg-emerald-500/25' : 'bg-white/10'}`}>{text}</div>
  );
  return (
    <div className="max-h-72 overflow-y-auto flex flex-col-reverse">
      <div className="space-y-1.5">
        {rows.flatMap((m) => [
          bubble(m.id, m.from_owner === owner, m.message),
          m.reply && bubble(`r${m.id}`, owner, m.reply),
        ])}
      </div>
    </div>
  );
}

function Composer({ onSend }) {
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);
  const submit = async () => {
    const ok = await onSend(text.trim());
    setFailed(!ok);
    if (ok) setText('');
  };
  return (
    <>
      <div className="flex gap-2">
        <input aria-label="Message" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && text.trim() && submit()} placeholder="Write a message" className={input} />
        <button onClick={submit} disabled={!text.trim()} className={send}>Send</button>
      </div>
      {failed && <div role="alert" className="text-xs text-red-300">Not sent. Sign in and try again.</div>}
    </>
  );
}

async function sendMine(message) {
  const user = await currentUser();
  if (!user) return false;
  const { error } = await supabase.from('support').insert({ uid: user.uid, email: user.email, message });
  return !error;
}

export function SupportBox() {
  const [rows, load] = useSupport(true);
  return (
    <details className="ui-panel rounded-3xl p-3">
      <summary className="cursor-pointer p-2 font-bold text-white">🛟 Help and support</summary>
      <div className="space-y-2">
        <Bubbles rows={rows} owner={false} />
        <Composer onSend={async (text) => { const ok = await sendMine(text); load(); return ok; }} />
      </div>
    </details>
  );
}

export function Want({ item }) {
  const [status, setStatus] = useState('');
  const ask = async () => setStatus((await sendMine(`I want this item: ${item.title}`)) ? 'Request sent. See Help and support.' : 'Sign in first.');
  return (
    <>
      <button onClick={ask} className="ui-go mt-2 px-4 py-2 rounded-xl text-xs font-bold">I want this</button>
      {status && <div role="status" className="text-xs text-slate-200">{status}</div>}
    </>
  );
}

export function OwnerChats({ rows, reload, notify }) {
  const [open, setOpen] = useState(null);
  const threads = threadsOf(rows);
  if (!threads.length) return <p className="text-center text-xs text-slate-400">No chats yet.</p>;
  return threads.map((t) => {
    const { uid, email } = t[0];
    return (
      <div key={uid} className="ui-panel rounded-3xl p-3 space-y-2">
        <button onClick={() => setOpen(open === uid ? null : uid)} aria-expanded={open === uid} className="w-full flex items-center gap-2 text-left">
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-bold text-white truncate">{email}</span>
            <span className="block text-xs text-slate-400 truncate">{t.at(-1).reply || t.at(-1).message}</span>
          </span>
          {isWaiting(t) && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">Waiting</span>}
        </button>
        {open === uid && (<>
          <Bubbles rows={t} owner />
          <Composer onSend={async (message) => {
            const { error } = await supabase.from('support').insert({ uid, email, message, from_owner: true });
            reload();
            return !error;
          }} />
          <button onClick={async () => {
            if (!window.confirm('Delete this whole chat?')) return;
            const { error } = await supabase.from('support').delete().eq('uid', uid);
            notify(error ? 'NOT DELETED' : 'CHAT DELETED');
            reload();
          }} className="text-xs text-red-300">Delete chat</button>
        </>)}
      </div>
    );
  });
}
