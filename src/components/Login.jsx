import { useEffect, useState } from 'react';
import { loginWithGoogle, watchUser } from '../cloud.js';

const SKIP = 'ascend_guest';
const QUESTS = [['Train for 30 minutes', 40], ['Read 10 pages', 25], ['Sleep before 11', 35]];

const CSS = `
.lg{position:absolute;inset:0;z-index:100;display:flex;flex-direction:column;overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 28px) 24px calc(env(safe-area-inset-bottom,0px) + 20px);color:#f4f1ff;
  background:radial-gradient(120% 60% at 50% 0%,#3b1d72,#140b2e 55%,#080512)}
.lg h1{font-size:52px;line-height:1;font-weight:700;letter-spacing:.08em;text-align:center;text-shadow:0 0 28px #a174ff}
.lg-gate{position:relative;width:132px;height:132px;margin:0 auto 18px;flex:none;display:grid;place-items:center;font-size:56px}
.lg-gate i{position:absolute;inset:0;border-radius:50%;border:2px dashed #a174ff;animation:lgSpin 18s linear infinite}
.lg-gate i+i{inset:14px;border:2px solid transparent;border-top-color:#f2b63d;border-bottom-color:#f2b63d;animation:lgSpin 5s linear infinite reverse}
.lg-log{margin:auto 0;padding:24px 0}
.lg-q{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #ffffff1a;font-size:14px}
.lg-box{width:22px;height:22px;border:2px solid #a174ff;transform:rotate(45deg) scale(.75);animation:lgTick 6s infinite}
.lg-xp{margin-top:16px;height:12px;border:1px solid #f2b63d88;border-radius:3px;overflow:hidden}
.lg-xp b{display:block;height:100%;background:linear-gradient(90deg,#c9821f,#ffe08a);transform-origin:left;animation:lgFill 6s infinite}
.lg-ember{position:absolute;bottom:-8px;width:4px;height:4px;border-radius:50%;background:#ffd27a;box-shadow:0 0 8px #ffb347;opacity:0;animation:lgRise 7s linear infinite;pointer-events:none}
.lg-go{width:100%;flex:none;padding:16px;border-radius:14px;background:#f2b63d;color:#221200;font-weight:800;box-shadow:0 5px 0 #8a5a0c}
.lg-go:active{transform:translateY(4px);box-shadow:0 1px 0 #8a5a0c}
.lg button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.lg button:disabled{opacity:.6}
@keyframes lgSpin{to{transform:rotate(360deg)}}
@keyframes lgTick{0%,12%{background:transparent}18%,92%{background:#f2b63d;border-color:#f2b63d}}
@keyframes lgFill{0%,12%{transform:scaleX(.08)}30%{transform:scaleX(.4)}50%{transform:scaleX(.7)}70%,92%{transform:scaleX(1)}}
@keyframes lgRise{10%{opacity:.9}to{transform:translate(24px,-75vh);opacity:0}}
.reduced-motion .lg *{animation:none!important}
@media (prefers-reduced-motion:reduce){.lg *{animation:none!important}}
`;

export default function Login() {
  const [user, setUser] = useState(undefined); // undefined while checking
  const [guest, setGuest] = useState(() => localStorage.getItem(SKIP) === '1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => watchUser((next) => {
    setUser(next);
    if (next) {
      // after a later logout, show this screen again
      localStorage.removeItem(SKIP);
      setGuest(false);
    }
  }), []);

  if (user || guest) return null;

  const signIn = async () => {
    setBusy(true);
    setError('');
    try {
      await loginWithGoogle();
    } catch (e) {
      console.error(e);
      setError('Sign-in did not finish. Check your internet and try again.');
    }
    setBusy(false);
  };
  const skip = () => {
    localStorage.setItem(SKIP, '1');
    setGuest(true);
  };

  return (
    <div className="lg" role="dialog" aria-label="Sign in to ASCEND">
      <style>{CSS}</style>
      {[8, 22, 41, 58, 76, 90].map((left, i) => <span key={left} className="lg-ember" style={{ left: `${left}%`, animationDelay: `${i * 1.1}s` }} />)}
      <div className="lg-gate" aria-hidden="true"><i /><i />⚔️</div>
      <h1 className="font-display">ASCEND</h1>
      <p className="text-center text-sm mt-2 text-violet-200">Turn your daily habits into levels.</p>

      <div className="lg-log" aria-hidden="true">
        {QUESTS.map(([name, xp], i) => (
          <div key={name} className="lg-q">
            <span className="lg-box" style={{ animationDelay: `${i * 1.1}s` }} />
            <span className="flex-1">{name}</span>
            <span className="font-display font-bold" style={{ color: '#ffd27a' }}>+{xp} XP</span>
          </div>
        ))}
        <div className="lg-xp"><b /></div>
      </div>

      {user === undefined ? <p className="text-center text-sm py-4">Opening the gate…</p> : (<>
        <button onClick={signIn} disabled={busy} className="lg-go font-display">{busy ? 'Signing in…' : 'Sign in with Google'}</button>
        <button onClick={skip} className="mt-4 py-2 text-sm text-violet-200 underline">Play without an account</button>
        {error && <p role="alert" className="text-center text-xs text-red-300 mt-2">{error}</p>}
      </>)}
    </div>
  );
}
