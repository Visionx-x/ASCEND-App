import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { currentUser, supabase } from '../cloud.js';
import './alerts.css';

const ICONS = {
  coin: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7l4 5-4 5-4-5z',
  duel: 'M4 4l11 11M20 4L9 15M6 13l5 5M18 13l-5 5M5 19l2-2M19 19l-2-2',
  cup: 'M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8',
};

const call = async (name) => {
  const { data, error } = await supabase.rpc(name);
  if (error) throw error;
  return data;
};
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };

// Pop-ups for duels and refer rewards, checked while the app is open
export default function Alerts({ onCoins, onOpen, still }) {
  const [queue, setQueue] = useState([]);
  const coins = useRef(onCoins);
  coins.current = onCoins;

  useEffect(() => {
    let busy = false;
    const add = (items) => setQueue((q) => [...q, ...items.filter((n) => !q.some((old) => old.id === n.id))]);

    const check = async () => {
      if (busy) return;
      busy = true;
      try {
        const user = await currentUser();
        if (!user) return;

        // refer rewards (the server gives each one only once)
        try {
          const won = await call('refer_claim');
          if (won > 0) {
            coins.current(won);
            add([{ id: `coin:${Date.now()}`, icon: 'coin', title: `+${won} coins`, text: 'Your Refer & Earn reward is added.', button: 'Open', to: 'refer' }]);
          }
        } catch (e) { console.error(e); }

        // duel prizes (the server pays each duel only once)
        try {
          const prize = await call('duel_claim');
          if (prize) coins.current(prize);
        } catch (e) { console.error(e); }

        const key = `ascend-alerts-${user.uid}`;
        const seen = read(key);
        const fresh = [];
        for (const d of await call('duel_list')) {
          const rival = d.rival || 'Your friend';
          let note = null;
          if (d.final) {
            const won = d.my_xp > d.rival_xp;
            note = { id: `end:${d.id}`, icon: 'cup', title: won ? 'You won the duel' : d.my_xp < d.rival_xp ? 'You lost the duel' : 'The duel is a draw', text: `${d.my_xp} XP against ${d.rival_xp} XP with ${rival}.${d.my_coins ? ` ${d.my_coins > 0 ? '+' : ''}${d.my_coins} coins.` : ''}` };
          } else if (d.to_answer) note = { id: `ask:${d.id}`, icon: 'duel', title: `${rival} challenged you`, text: 'Most XP in 7 days wins. Accept?' };
          else if (d.status === 'active' && d.mine) note = { id: `yes:${d.id}`, icon: 'duel', title: `${rival} accepted your duel`, text: 'The 7 days have started.' };
          if (note && !seen.includes(note.id)) fresh.push({ ...note, button: 'See duel', to: 'duel' });
        }
        add(fresh);
      } catch (e) {
        console.error(e);
      } finally {
        busy = false;
      }
    };

    const first = setTimeout(check, 2500);
    const timer = setInterval(check, 20000);
    document.addEventListener('visibilitychange', check);
    return () => { clearTimeout(first); clearInterval(timer); document.removeEventListener('visibilitychange', check); };
  }, []);

  const note = queue[0];
  if (!note) return null;

  const done = async (go) => {
    setQueue((q) => q.slice(1));
    if (go) onOpen(note.to);
    const user = await currentUser();
    if (!user) return;
    const key = `ascend-alerts-${user.uid}`;
    try { localStorage.setItem(key, JSON.stringify([...read(key), note.id].slice(-100))); } catch { /* storage full */ }
  };

  return createPortal(
    <div className={`al-back ${still ? 'al-still' : ''}`}>
      <div role="alertdialog" aria-label={note.title} key={note.id} className="al-card">
        <div className="al-icon">
          <svg viewBox="0 0 24 24" className="w-10 h-10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[note.icon]} /></svg>
        </div>
        <div className="font-display text-2xl font-bold text-white mt-3">{note.title}</div>
        <div className="text-sm text-slate-300 mt-1">{note.text}</div>
        <button onClick={() => done(true)} className="ui-go w-full rounded-full py-3 mt-4 font-display font-bold">{note.button}</button>
        <button onClick={() => done(false)} className="w-full py-2 mt-1 text-sm text-slate-400">Later</button>
      </div>
    </div>,
    document.body,
  );
}
