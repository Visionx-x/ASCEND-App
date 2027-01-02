import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Warrior from '../components/Warrior.jsx';
import { currentUser, supabase } from '../cloud.js';
import { shiftDay } from '../lib/game.js';
import { HeroArt, heroOf } from './items.jsx';
import './duel.css';

const call = async (name, args) => {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
};

// XP earned in the 7 days of a duel
const scoreFrom = (history, start) => Array.from({ length: 7 }, (_, i) => history[shiftDay(start, i)] || 0).reduce((a, b) => a + b, 0);

// send my newest score for every running duel, then return the fresh list
async function syncDuels(history) {
  if (!(await currentUser())) throw new Error('Sign in on the More page to duel friends.');
  let list = await call('duel_list');
  const stale = list.filter((d) => d.status === 'active' && !d.final);
  if (stale.length) {
    await Promise.all(stale.map((d) => call('duel_score', { p_id: d.id, p_xp: scoreFrom(history, d.start_day) })));
    list = await call('duel_list');
  }
  return list;
}

// keeps scores moving even when the duel page is closed
export function DuelSync({ state }) {
  useEffect(() => {
    const push = () => syncDuels(state.history).catch(() => {});
    const first = setTimeout(push, 3000);
    const timer = setInterval(push, 60000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [state.history]);
  return null;
}

const Swords = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4l11 11M20 4L9 15M6 13l5 5M18 13l-5 5M5 19l2-2M19 19l-2-2" /></svg>
);

export function DuelBanner({ onOpen }) {
  const [waiting, setWaiting] = useState(0);
  useEffect(() => {
    currentUser().then((u) => u && call('duel_list').then((l) => setWaiting(l.filter((d) => d.to_answer).length))).catch(() => {});
  }, []);
  return (
    <button onClick={onOpen} className="du-banner ui-panel w-full rounded-3xl p-4 mt-4 flex items-center gap-3 text-left active:scale-[.98] transition">
      <span className="w-11 h-11 shrink-0 flex items-center justify-center text-amber-300"><Swords className="w-8 h-8" /></span>
      <span className="flex-1">
        <span className="block font-display text-base font-bold text-white">Friend Duel</span>
        <span className="block text-xs text-slate-400">Most XP in 7 days wins.</span>
      </span>
      {waiting > 0 && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">{waiting} new</span>}
      <span className="text-slate-400" aria-hidden="true">›</span>
    </button>
  );
}

const Art = ({ skin, state }) => {
  const hero = heroOf(skin);
  if (hero) return <HeroArt hero={hero} className="w-full h-full" />;
  if (state) return <Warrior state={state} bare />;
  return (
    <svg viewBox="0 0 100 120" className="w-full h-full" aria-hidden="true">
      <path d="M50 14l18 20-6 18H38l-6-18z M14 118l12-50 24-10 24 10 12 50z" fill="#1a1030" stroke="#ff5470" strokeWidth="2" strokeLinejoin="round" />
      <path d="M40 36l8 3M60 36l-8 3" stroke="#ff5470" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

// full screen "versus" moment
function Versus({ duel, state, onClose }) {
  const total = duel.my_xp + duel.rival_xp;
  const mine = total ? (duel.my_xp / total) * 100 : 50;
  const result = !duel.over ? `${duel.days_left} ${duel.days_left === 1 ? 'day' : 'days'} left`
    : !duel.final ? 'Waiting for the last XP'
      : duel.my_xp > duel.rival_xp ? 'Victory' : duel.my_xp < duel.rival_xp ? 'Defeat' : 'Draw';
  return createPortal(
    <div role="dialog" aria-label={`Duel against ${duel.rival}`} onClick={onClose} className={`du-stage ${state.settings.reducedMotion ? 'du-still' : ''}`}>
      <div className="du-half du-left"><div className="du-art"><Art skin={state.skin} state={state} /></div><div className="du-name">{state.name || 'You'}</div><div className="du-xp">{duel.my_xp.toLocaleString()} XP</div></div>
      <div className="du-half du-right"><div className="du-art"><Art skin={duel.rival_skin} /></div><div className="du-name">{duel.rival || 'Friend'}</div><div className="du-xp">{duel.rival_xp.toLocaleString()} XP</div></div>
      <div className="du-slash" />
      <div className="du-flash" />
      {[20, 38, 52, 66, 82].map((y, i) => <i key={y} className="du-spark" style={{ top: `${y}%`, animationDelay: `${0.9 + i * 0.25}s` }} />)}
      <div className="du-vs">VS</div>
      <div className="du-foot">
        <div className="du-bar"><div style={{ width: `${mine}%` }} /></div>
        <div className="font-display text-2xl font-bold text-white mt-3">{result}</div>
        <div className="text-xs text-slate-400 mt-1">Tap to close</div>
      </div>
    </div>,
    document.body,
  );
}

export default function Duel({ state, onBack }) {
  const [list, setList] = useState(null);
  const [myCode, setMyCode] = useState('');
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [showing, setShowing] = useState(null);
  const fail = (e) => { console.error(e); setProblem(e.message || 'Something went wrong'); };

  const load = useCallback(async () => {
    const fresh = await syncDuels(state.history);
    setList(fresh);
    return fresh;
  }, [state.history]);
  useEffect(() => {
    load().then(() => call('refer_status')).then((s) => setMyCode(s.code)).catch(fail);
    const timer = setInterval(() => load().catch(fail), 20000);
    return () => clearInterval(timer);
  }, [load]);

  const act = async (work) => {
    setBusy(true); setProblem(''); setNote('');
    try { await work(); } catch (e) { fail(e); }
    setBusy(false);
  };
  const me = { p_name: state.name || 'Warrior', p_skin: state.skin || null };
  const challenge = (e) => {
    e.preventDefault();
    act(async () => { await call('duel_challenge', { p_code: code, ...me }); setCode(''); setNote('Challenge sent. It starts when your friend accepts.'); await load(); });
  };
  const answer = (d, yes) => act(async () => {
    await call('duel_answer', { p_id: d.id, p_yes: yes, ...me });
    const fresh = await load();
    if (yes) setShowing(d.id);
    return fresh;
  });

  const open = list?.find((d) => d.id === showing);

  return (
    <div className="ui-app view-enter space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold text-white">Friend Duel</h2>
        <button onClick={onBack} className="text-xs text-slate-300 px-3 py-1.5 rounded-full bg-white/10">Back</button>
      </div>

      <form onSubmit={challenge} className="ui-panel rounded-3xl p-4 space-y-2">
        <label htmlFor="du-in" className="block text-sm font-bold text-white">Challenge a friend</label>
        <div className="flex gap-2">
          <input id="du-in" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} autoComplete="off" placeholder="Friend's code" className="flex-1 min-w-0 rounded-full bg-white/10 px-4 py-2 text-white tracking-widest outline-none" />
          <button disabled={busy || code.trim().length < 6} className="ui-go rounded-full px-5 text-sm font-bold disabled:opacity-40">Duel</button>
        </div>
        {myCode && <p className="text-xs text-slate-400">Your code: <b className="text-white tracking-widest select-all">{myCode}</b></p>}
      </form>

      {note && <p role="status" className="text-center text-sm text-emerald-300">{note}</p>}
      {problem && <p role="alert" className="text-center text-sm text-red-300">{problem}</p>}
      {!list && !problem && <p className="text-center text-sm text-slate-400">Loading duels…</p>}
      {list && !list.length && <p className="text-center text-sm text-slate-400 py-6">No duels yet. Send a friend your first challenge.</p>}

      {list?.map((d, i) => (
        <div key={d.id} className="du-card ui-panel rounded-3xl p-4" style={{ animationDelay: `${i * 0.08}s` }}>
          {d.status === 'pending' ? (
            <>
              <div className="text-sm font-bold text-white">{d.to_answer ? `${d.rival} challenged you` : 'Waiting for your friend to accept'}</div>
              <div className="flex gap-2 mt-3">
                {d.to_answer && <button disabled={busy} onClick={() => answer(d, true)} className="ui-go flex-1 rounded-full py-2 text-sm font-bold">Accept</button>}
                <button disabled={busy} onClick={() => answer(d, false)} className="flex-1 rounded-full py-2 text-sm font-bold text-slate-300 bg-white/10">{d.to_answer ? 'Decline' : 'Cancel'}</button>
              </div>
            </>
          ) : (
            <button onClick={() => setShowing(d.id)} className="w-full text-left active:scale-[.98] transition">
              <span className="flex items-center justify-between gap-2 text-sm font-bold text-white">
                <span className="truncate">You</span><Swords className="w-6 h-6 shrink-0 text-amber-300" /><span className="truncate">{d.rival}</span>
              </span>
              <span className="du-bar block mt-2"><span className="block" style={{ width: `${d.my_xp + d.rival_xp ? (d.my_xp / (d.my_xp + d.rival_xp)) * 100 : 50}%` }} /></span>
              <span className="flex justify-between text-xs font-bold mt-1"><span style={{ color: 'rgb(var(--accent))' }}>{d.my_xp.toLocaleString()} XP</span><span className="text-rose-400">{d.rival_xp.toLocaleString()} XP</span></span>
              <span className="block text-[11px] text-slate-400 mt-1 text-center">{d.over ? (d.final ? 'Finished. Tap to see the result.' : 'Ended. Waiting for the last XP.') : `${d.days_left} days left`}</span>
            </button>
          )}
        </div>
      ))}

      {open && <Versus duel={open} state={state} onClose={() => setShowing(null)} />}
    </div>
  );
}
