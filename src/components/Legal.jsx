import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { currentUser, supabase } from '../cloud.js';

export const TITLES = { privacy: 'Privacy Policy', terms: 'Terms of Use' };

// Shown until the owner saves their own text
export const DEFAULTS = {
  privacy: `ASCEND Privacy Policy

What we collect
- Your Google account name and email, used to sign you in.
- Your game progress: missions, XP, streaks, coins and items.
- Messages you send to support, and payment details you submit for purchases.

What other players can see
Your player name, level, title, hero and XP can appear in the Arena and Friend Duels.

Who handles the data
Google Firebase handles sign-in. Supabase stores app data. We do not sell your data.

Deleting your account
Open About and tap "Delete my account", or email us. We delete your data within 30 days. Payment records may be kept where the law requires it.

Contact: yashkiller00@gmail.com`,
  terms: `ASCEND Terms of Use

- Use your own account and do not cheat, fake XP or abuse invites.
- Coins and items are for use inside ASCEND only and have no cash value.
- We may remove accounts that cheat or abuse the app.
- The app is a habit tool and does not give medical advice.

Contact: yashkiller00@gmail.com`,
};

export async function loadDoc(id) {
  const { data, error } = await supabase.from('legal_docs').select('body').eq('id', id).maybeSingle();
  if (error) throw error;
  return data?.body || DEFAULTS[id];
}

export function LegalViewer({ id, onClose }) {
  const [text, setText] = useState(null);
  useEffect(() => { loadDoc(id).then(setText).catch(() => setText(DEFAULTS[id])); }, [id]);
  return createPortal(
    <div onClick={onClose} className="fixed inset-0 z-[100000] flex items-center justify-center p-4" style={{ background: '#02040ad9' }}>
      <div role="dialog" aria-label={TITLES[id]} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm max-h-[85vh] flex flex-col rounded-3xl border border-white/10 p-4" style={{ background: '#101624' }}>
        <div className="overflow-y-auto whitespace-pre-wrap text-sm text-slate-300 leading-relaxed">{text ?? 'Loading…'}</div>
        <button onClick={onClose} className="ui-go mt-3 shrink-0 rounded-full py-2.5 font-bold">Close</button>
      </div>
    </div>,
    document.body,
  );
}

function DeleteAccount() {
  const [pending, setPending] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [problem, setProblem] = useState('');
  const run = async (action) => {
    const { data, error } = await supabase.rpc('delete_request', { p_action: action });
    if (error) throw error;
    setPending(data);
    setProblem('');
  };
  const fail = (e) => { console.error(e); setProblem('Could not reach the server. Try again.'); };
  useEffect(() => {
    currentUser().then((u) => { if (!u) return null; setSignedIn(true); return run('status'); }).catch(fail);
  }, []);

  if (!signedIn) return <p className="text-xs text-center text-slate-500">Sign in to delete your account.</p>;
  const ask = () => {
    if (window.confirm('Ask us to delete your account and all your data? This cannot be undone once done.')) run('ask').catch(fail);
  };
  return (
    <div className="space-y-2 text-center">
      {pending ? (
        <>
          <p className="text-sm text-amber-300">Deletion requested. Your account will be deleted within 30 days.</p>
          <button onClick={() => run('cancel').catch(fail)} className="w-full rounded-2xl py-3 text-sm font-bold text-white bg-white/10">Cancel request</button>
        </>
      ) : (
        <button onClick={ask} className="w-full rounded-2xl py-3 text-sm font-bold text-red-300 border border-red-500/40 bg-red-500/10">Delete my account</button>
      )}
      {problem && <p role="alert" className="text-xs text-red-300">{problem}</p>}
    </div>
  );
}

// extra buttons under the About page
export function AboutExtras() {
  const [open, setOpen] = useState(null);
  return (
    <div className="mt-4 space-y-3">
      {Object.entries(TITLES).map(([id, title]) => (
        <button key={id} onClick={() => setOpen(id)} className="ui-panel w-full rounded-2xl p-4 flex justify-between text-sm font-bold text-white">
          <span>{title}</span><span className="text-slate-400" aria-hidden="true">›</span>
        </button>
      ))}
      <DeleteAccount />
      {open && <LegalViewer id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
