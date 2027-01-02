import { useCallback, useEffect, useState } from 'react';
import { currentUser, supabase } from '../cloud.js';
import { levelOf } from '../lib/game.js';
import './refer.css';

// keep these the same as in supabase-referral.sql
const YOU = 1000;
const FRIEND = 500;
const NEW_PLAYER_MAX_LEVEL = 5;

const Coin = (props) => (
  <g {...props}>
    <circle r="11" fill="#ffc83d" stroke="#fff3c4" strokeWidth="2" />
    <path d="M0 -6L5 0L0 6L-5 0Z" fill="#a86b00" />
  </g>
);

const Phone = ({ x, label }) => (
  <g transform={`translate(${x} 22)`}>
    <rect width="90" height="164" rx="16" fill="#0b1020" stroke="rgb(var(--accent))" strokeWidth="2.5" />
    <rect x="30" y="7" width="30" height="6" rx="3" fill="#ffffff2e" />
    <text x="45" y="154" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">{label}</text>
  </g>
);

const Fighter = ({ x, y, color, ...rest }) => (
  <g transform={`translate(${x} ${y})`} {...rest}>
    <circle cy="-20" r="11" fill={color} />
    <path d="M-20 22L-13 -6L0 -11L13 -6L20 22Z" fill={color} />
  </g>
);

// 10 second movie: share, join, coins, new hero
function Movie() {
  const [run, setRun] = useState(0);
  return (
    <section className="ui-panel rounded-3xl p-3">
      <svg key={run} viewBox="0 0 320 210" className="rf-movie w-full" role="img" aria-label="Share your code, your friend joins, you both get coins, then buy a new character">
        <Phone x={14} label="YOU" />
        <Phone x={216} label="FRIEND" />
        <Fighter x={59} y={92} color="rgb(var(--accent))" />
        <Fighter x={261} y={92} color="#a56bff" className="rf-friend" />

        {/* 1. the invite flies across */}
        <path className="rf-trail" d="M84 70Q160 0 236 70" fill="none" stroke="rgb(var(--accent))" strokeWidth="2" strokeDasharray="6 7" />
        <g className="rf-ticket">
          <rect x="-26" y="-14" width="52" height="28" rx="6" fill="#fff" />
          <text y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0b1020">CODE</text>
        </g>

        {/* 2. joined */}
        <g transform="translate(261 58)"><g className="rf-pop">
          <circle r="14" fill="#22e66b" /><path d="M-6 0L-2 5L7 -5" fill="none" stroke="#04210f" strokeWidth="3" strokeLinecap="round" />
        </g></g>

        {/* 3. coins for both */}
        {[0, 1, 2].map((i) => <g key={i} className="rf-coin-you" style={{ animationDelay: `${i * 0.18}s` }}><Coin /></g>)}
        {[0, 1].map((i) => <g key={i} className="rf-coin-friend" style={{ animationDelay: `${i * 0.18}s` }}><Coin /></g>)}

        {/* 4. a new character for you */}
        <g transform="translate(59 88)"><g className="rf-unlock">
          <rect x="-36" y="-46" width="72" height="92" rx="10" fill="#101a30" stroke="#ffc83d" strokeWidth="3" />
          <Fighter x={0} y={6} color="#ffc83d" />
          <text y="40" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffc83d">NEW HERO</text>
        </g></g>
      </svg>

      <div className="rf-steps grid grid-cols-4 gap-1.5 text-center">
        {['Share code', 'Friend joins', 'Get coins', 'Buy hero'].map((t, i) => (
          <div key={`${run}-${t}`} className="rf-step rounded-xl py-1.5 text-[10px] font-bold text-white" style={{ animationDelay: `${i * 2.5}s` }}>{i + 1}. {t}</div>
        ))}
      </div>
      <button onClick={() => setRun(run + 1)} className="block mx-auto mt-2 text-xs text-slate-400 underline">Play from start</button>
    </section>
  );
}

export function ReferBanner({ onOpen }) {
  return (
    <button onClick={onOpen} className="rf-banner ui-panel w-full rounded-3xl p-4 mt-4 flex items-center gap-3 text-left active:scale-[.98] transition">
      <svg viewBox="-14 -14 28 28" className="w-11 h-11 shrink-0" aria-hidden="true"><Coin /></svg>
      <span className="flex-1">
        <span className="block font-display text-base font-bold text-white">Refer & Earn</span>
        <span className="block text-xs text-slate-400">Invite a friend. Get {YOU} coins.</span>
      </span>
      <span className="text-slate-400" aria-hidden="true">›</span>
    </button>
  );
}

export default function Refer({ state, onCoins, onBack, notify }) {
  const [info, setInfo] = useState(null);
  const [problem, setProblem] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState(0);
  const fail = (e) => { console.error(e); setProblem(e.message || 'Something went wrong'); };

  const call = async (name, args) => {
    const { data, error } = await supabase.rpc(name, args);
    if (error) throw error;
    return data;
  };

  const load = useCallback(async () => {
    if (!(await currentUser())) throw new Error('Sign in on the More page to get your code.');
    const status = await call('refer_status');
    const coins = await call('refer_claim');
    if (coins > 0) { onCoins(coins); setWon(coins); }
    setInfo(status);
    setProblem('');
  }, []);
  useEffect(() => { load().catch(fail); }, [load]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(info.code); notify('CODE COPIED'); } catch { notify('PRESS AND HOLD THE CODE TO COPY'); }
  };
  const share = async () => {
    const text = `Join me on ASCEND! Use my code ${info.code} and get ${FRIEND} coins.`;
    if (navigator.share) {
      try { await navigator.share({ text }); } catch { /* closed by the user */ }
    } else {
      try { await navigator.clipboard.writeText(text); notify('INVITE COPIED'); } catch { notify('COPY YOUR CODE AND SEND IT'); }
    }
  };
  const redeem = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await call('refer_redeem', { p_code: code }); await load(); } catch (err) { fail(err); }
    setBusy(false);
  };

  return (
    <div className="ui-app view-enter space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-3xl font-bold text-white">Refer & Earn</h2>
        <button onClick={onBack} className="text-xs text-slate-300 px-3 py-1.5 rounded-full bg-white/10">Back</button>
      </div>

      {won > 0 && (
        <div role="status" className="rf-win relative overflow-hidden ui-panel rounded-3xl p-4 text-center">
          {Array.from({ length: 10 }, (_, i) => <svg key={i} viewBox="-14 -14 28 28" className="rf-rain" style={{ left: `${i * 10 + 2}%`, animationDelay: `${(i % 5) * 0.25}s` }} aria-hidden="true"><Coin /></svg>)}
          <div className="relative font-display text-3xl font-bold text-amber-300">+{won} coins</div>
          <div className="relative text-xs text-slate-300">Added to your coins.</div>
        </div>
      )}

      <Movie />

      {problem && <p role="alert" className="text-center text-sm text-red-300">{problem}</p>}
      {!info && !problem && <p className="text-center text-sm text-slate-400">Getting your code…</p>}

      {info && (
        <>
          <section className="ui-panel rounded-3xl p-4 text-center space-y-3">
            <div className="text-xs tracking-[0.15em] uppercase text-slate-400">Your code</div>
            <button onClick={copy} className="rf-code w-full rounded-2xl py-3 font-display text-3xl font-bold tracking-[0.35em] text-white select-all">{info.code}</button>
            <button onClick={share} className="ui-go w-full rounded-full py-3 font-display font-bold active:scale-95 transition">Invite a friend</button>
            <div className="text-xs text-slate-400">{info.friends} of 20 friends joined. You get {YOU} coins each, they get {FRIEND}.</div>
          </section>

          {!info.used && levelOf(state) <= NEW_PLAYER_MAX_LEVEL && (
            <form onSubmit={redeem} className="ui-panel rounded-3xl p-4 space-y-2">
              <label htmlFor="rf-in" className="block text-sm font-bold text-white">Have a friend's code?</label>
              <div className="flex gap-2">
                <input id="rf-in" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} autoComplete="off" placeholder="ABC123" className="flex-1 min-w-0 rounded-full bg-white/10 px-4 py-2 text-white tracking-widest outline-none" />
                <button disabled={busy || code.trim().length < 6} className="ui-go rounded-full px-5 text-sm font-bold disabled:opacity-40">Use</button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
