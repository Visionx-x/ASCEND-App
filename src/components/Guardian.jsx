import { useEffect, useState } from 'react';
import { Monster } from './BossBattle.jsx';
import './guardian.css';

const NAMES = ['The Gatekeeper', 'The Iron Fang', 'The Storm Warden', 'The Crown Keeper', 'The Titan', 'The Eternal'];

// A guardian who talks to the player from an empty throne
export default function Guardian({ tier, league, color, level, need }) {
  const gap = need - level;
  const lines = gap > 0
    ? [`So you are level ${level}? Come back at level ${need}.`, `${gap} more ${gap === 1 ? 'level' : 'levels'} stand between us. Will you quit first?`, `The ${league} throne is empty. You are not ready to sit on it.`, 'Every quest you skip, I sleep easier.']
    : ['You left this throne behind. Was it too easy for you?', 'Nobody guards this league now. Your real fight is above.', 'Looking back? Champions look up.'];
  const [index, setIndex] = useState(0);
  const [letters, setLetters] = useState(0);
  const line = lines[index % lines.length];

  useEffect(() => {
    setLetters(0);
    const typing = setInterval(() => setLetters((n) => n + 1), 28);
    const next = setTimeout(() => setIndex((i) => i + 1), 6000);
    return () => { clearInterval(typing); clearTimeout(next); };
  }, [index]);

  return (
    <button onClick={() => setIndex((i) => i + 1)} aria-label={`${NAMES[tier % NAMES.length]} says: ${line}`} className="gd w-full rounded-3xl p-4 text-center" style={{ '--c': color }}>
      <div className="gd-say"><span aria-hidden="true">{line.slice(0, letters)}<span className="gd-cursor">|</span></span></div>
      <div className="gd-body"><Monster className="w-40 h-40 mx-auto" /></div>
      <div className="font-display text-xl font-bold text-white">{NAMES[tier % NAMES.length]}</div>
      <div className="text-xs text-slate-400">Guardian of the {league} throne · tap to hear more</div>
    </button>
  );
}
