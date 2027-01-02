
import { useEffect, useState } from 'react';
import { loginWithGoogle, watchUser } from '../cloud.js';
import { LegalViewer } from './Legal.jsx';

const SKIP = 'ascend_guest';

const QUESTS = [
  ['Train for 30 minutes', 40],
  ['Read 10 pages', 25],
  ['Sleep before 11', 35],
];

const CSS = `
.lg {
  position: fixed;
  inset: 0;
  z-index: 99999;
  width: 100%;
  height: 100%;
  min-height: 100dvh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
  overflow-y: auto;
  padding:
    calc(env(safe-area-inset-top, 0px) + 28px)
    24px
    calc(env(safe-area-inset-bottom, 0px) + 24px);
  color: #f4f1ff;
  background:
    radial-gradient(120% 60% at 50% 0%,
    #3b1d72, #140b2e 55%, #080512);
  isolation: isolate;
}

.lg * {
  box-sizing: border-box;
}

.lg-gate {
  position: relative;
  width: 132px;
  height: 132px;
  margin: 0 auto 18px;
  flex: none;
  display: grid;
  place-items: center;
  font-size: 56px;
}

.lg-gate i {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px dashed #a174ff;
  animation: lgSpin 18s linear infinite;
}

.lg-gate i + i {
  inset: 14px;
  border: 2px solid transparent;
  border-top-color: #f2b63d;
  border-bottom-color: #f2b63d;
  animation: lgSpin 5s linear infinite reverse;
}

.lg h1 {
  margin: 0;
  font-size: 52px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: .08em;
  text-align: center;
  text-shadow: 0 0 28px #a174ff;
}

.lg-subtitle {
  margin-top: 10px;
  text-align: center;
  font-size: 14px;
  color: #d8c6ff;
}

.lg-log {
  width: 100%;
  max-width: 420px;
  margin: auto auto;
  padding: 32px 0;
  align-self: center;
}

.lg-q {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #ffffff1a;
  font-size: 14px;
}

.lg-box {
  width: 22px;
  height: 22px;
  flex: none;
  border: 2px solid #a174ff;
  transform: rotate(45deg) scale(.75);
  animation: lgTick 6s infinite;
}

.lg-xp {
  margin-top: 20px;
  height: 12px;
  border: 1px solid #f2b63d88;
  border-radius: 8px;
  overflow: hidden;
}

.lg-xp b {
  display: block;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #c9821f, #ffe08a);
  transform-origin: left;
  animation: lgFill 6s infinite;
}

.lg-ember {
  position: absolute;
  bottom: -8px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #ffd27a;
  box-shadow: 0 0 8px #ffb347;
  opacity: 0;
  animation: lgRise 7s linear infinite;
  pointer-events: none;
}

.lg-actions {
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  flex: none;
}

.lg-go {
  width: 100%;
  padding: 16px;
  border: none;
  border-radius: 14px;
  background: #f2b63d;
  color: #221200;
  font-size: 15px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 5px 0 #8a5a0c;
  transition: transform .15s, box-shadow .15s, opacity .15s;
}

.lg-go:active {
  transform: translateY(4px);
  box-shadow: 0 1px 0 #8a5a0c;
}

.lg-go:disabled {
  opacity: .6;
  cursor: wait;
}

.lg-skip {
  display: block;
  width: 100%;
  margin-top: 18px;
  padding: 10px;
  border: none;
  background: transparent;
  color: #d8c6ff;
  font-size: 14px;
  text-decoration: underline;
  cursor: pointer;
}

.lg-error {
  margin-top: 12px;
  text-align: center;
  font-size: 12px;
  color: #fca5a5;
}

.lg button:focus-visible {
  outline: 3px solid white;
  outline-offset: 4px;
}

.lg-agree { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 14px; font-size: 13px; color: #d8c6ff; cursor: pointer; }
.lg-agree input { width: 22px; height: 22px; flex: none; accent-color: #f2b63d; }
.lg-agree button { padding: 0; border: none; background: none; color: #ffd27a; font: inherit; text-decoration: underline; cursor: pointer; }
.lg-go:disabled { cursor: not-allowed; }

@keyframes lgSpin {
  to { transform: rotate(360deg); }
}

@keyframes lgTick {
  0%, 12% {
    background: transparent;
  }
  18%, 92% {
    background: #f2b63d;
    border-color: #f2b63d;
  }
}

@keyframes lgFill {
  0%, 12% { transform: scaleX(.08); }
  30% { transform: scaleX(.4); }
  50% { transform: scaleX(.7); }
  70%, 92% { transform: scaleX(1); }
}

@keyframes lgRise {
  10% { opacity: .9; }
  to {
    transform: translate(24px, -75vh);
    opacity: 0;
  }
}

.reduced-motion .lg *,
@media (prefers-reduced-motion: reduce) {
  animation: none !important;
}

@media (max-height: 650px) {
  .lg {
    padding-top: 16px;
  }
  .lg-gate {
    width: 90px;
    height: 90px;
    font-size: 42px;
    margin-bottom: 12px;
  }
  .lg h1 {
    font-size: 42px;
  }
  .lg-log {
    padding: 16px 0;
  }
}
`;

export default function Login() {
  const [user, setUser] = useState(undefined);
  const [guest, setGuest] = useState(
    () => localStorage.getItem(SKIP) === '1'
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [agreed, setAgreed] = useState(() => localStorage.getItem('ascend-agreed') === '1');
  const [doc, setDoc] = useState(null);
  const agree = (yes) => { setAgreed(yes); if (yes) localStorage.setItem('ascend-agreed', '1'); else localStorage.removeItem('ascend-agreed'); };

  useEffect(() => {
    return watchUser((next) => {
      setUser(next);

      if (next) {
        localStorage.removeItem(SKIP);
        setGuest(false);
      }
    });
  }, []);

  if (user || guest) return null;

  const signIn = async () => {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await loginWithGoogle();
    } catch (e) {
      console.error(e);
      setError(
        'Sign-in did not finish. Check your internet and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const skip = () => {
    localStorage.setItem(SKIP, '1');
    setGuest(true);
  };

  return (
    <>
      <style>{CSS}</style>

      <div
        className="lg"
        role="dialog"
        aria-label="Sign in to ASCEND"
      >
        {[8, 22, 41, 58, 76, 90].map((left, i) => (
          <span
            key={left}
            className="lg-ember"
            style={{
              left: `${left}%`,
              animationDelay: `${i * 1.1}s`,
            }}
          />
        ))}

        <div className="lg-gate" aria-hidden="true">
          <i />
          <i />
          ⚔️
        </div>

        <h1 className="font-display">ASCEND</h1>

        <p className="lg-subtitle">
          Turn your daily habits into levels.
        </p>

        <div className="lg-log" aria-hidden="true">
          {QUESTS.map(([name, xp], i) => (
            <div key={name} className="lg-q">
              <span
                className="lg-box"
                style={{ animationDelay: `${i * 1.1}s` }}
              />

              <span className="flex-1">{name}</span>

              <span
                className="font-display font-bold"
                style={{ color: '#ffd27a' }}
              >
                +{xp} XP
              </span>
            </div>
          ))}

          <div className="lg-xp">
            <b />
          </div>
        </div>

        {user === undefined ? (
          <p className="text-center text-sm py-4">
            Opening the gate…
          </p>
        ) : (
          <div className="lg-actions">
            <label className="lg-agree">
              <input type="checkbox" checked={agreed} onChange={(e) => agree(e.target.checked)} />
              <span>
                I agree to the <button type="button" onClick={(e) => { e.preventDefault(); setDoc('privacy'); }}>Privacy Policy</button> and <button type="button" onClick={(e) => { e.preventDefault(); setDoc('terms'); }}>Terms of Use</button>.
              </span>
            </label>

            <button
              onClick={signIn}
              disabled={busy || !agreed}
              className="lg-go font-display"
            >
              {busy ? 'Signing in…' : 'Sign in with Google'}
            </button>

            <button
              onClick={skip}
              className="lg-skip"
            >
              Play without an account
            </button>

            {error && (
              <p className="lg-error" role="alert">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
      {doc && <LegalViewer id={doc} onClose={() => setDoc(null)} />}
    </>
  );
}
