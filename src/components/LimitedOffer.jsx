import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { currentUser, supabase } from '../cloud.js';
import { useRows } from './owner/useRows.js';

const tint = (a) => `rgb(var(--accent, 61 150 255) / ${a})`;
const CSS = `
.lo{position:relative;overflow:hidden}
.lo-art{animation:loFloat 3.2s ease-in-out infinite}
.lo-buy{position:relative;overflow:hidden}
.lo-buy::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,#ffffff66 50%,transparent 60%);transform:translateX(-100%);animation:loShine 3s infinite}
.lo-pop{animation:loPop .45s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes loFloat{50%{transform:translateY(-7px)}}
@keyframes loShine{55%,100%{transform:translateX(100%)}}
@keyframes loPop{from{opacity:0;transform:scale(.8)}}
.reduced-motion .lo-art,.reduced-motion .lo-buy::after{animation:none}
@media (prefers-reduced-motion:reduce){.lo-art,.lo-buy::after,.lo-pop{animation:none}}
`;

// Tells the player the result once, as soon as the owner decides
export function Result({ orders }) {
  const [seen, setSeen] = useState(() => JSON.parse(localStorage.getItem('ascend_results') || '[]'));
  const order = orders.find((o) => o.status !== 'pending' && !seen.includes(`${o.id}:${o.status}`));
  if (!order) return null;
  const ok = order.status === 'approved';
  const close = () => {
    const next = [...seen, `${order.id}:${order.status}`];
    localStorage.setItem('ascend_results', JSON.stringify(next));
    setSeen(next);
  };
  return createPortal(
    <div role="alertdialog" aria-label="Payment result" className="fixed inset-0 z-[120] flex items-center justify-center p-6" style={{ background: '#050812e6' }}>
      <style>{CSS}</style>
      <div className="lo-pop w-full max-w-xs rounded-3xl p-6 text-center text-white" style={{ background: '#111a2e', border: `1px solid ${ok ? '#34d399' : '#f87171'}` }}>
        <div className="text-6xl">{ok ? '🎉' : '⚠️'}</div>
        <h2 className="font-display text-2xl font-bold mt-3">{ok ? 'You got it! ✅' : order.status === 'removed' ? 'Item removed' : 'Payment rejected'}</h2>
        <p className="text-sm text-slate-300 mt-2">
          {ok ? `${order.title} is unlocked. Find it in Item Shop, My items.`
            : order.status === 'removed' ? `${order.title} was removed from your items. Ask in Help and support if this looks wrong.`
            : `We did not receive ₹${order.price} for ${order.title}, so it stays locked. Do not confirm a payment you have not made. If money left your account, send your UPI transaction ID in Help and support.`}
        </p>
        <button onClick={close} className="ui-go w-full mt-5 py-3 rounded-2xl font-display font-bold">OK</button>
      </div>
    </div>,
    document.body,
  );
}

const ASK = 'ascend_paying'; // remembers an unfinished payment if the app closes

export function LimitedBanner({ owned = [] }) {
  const [now, setNow] = useState(Date.now());
  const [asking, setAsking] = useState(() => JSON.parse(localStorage.getItem(ASK) || 'null'));
  const [note, setNote] = useState('');
  const [drops] = useRows((db) => db.from('drops').select('*').gt('ends_at', new Date().toISOString()).order('ends_at').limit(3));
  const [settings] = useRows((db) => db.from('settings').select('*'));
  const [orders, reload] = useRows(async (db) => {
    const user = await currentUser();
    return user ? db.from('orders').select('*').eq('uid', user.uid) : { data: [] };
  });
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const remember = (value) => {
    setAsking(value);
    if (value) localStorage.setItem(ASK, JSON.stringify(value));
    else localStorage.removeItem(ASK);
  };
  const pay = async (d) => {
    setNote('');
    const upi = settings.find((s) => s.key === 'upi_id')?.value;
    if (!(await currentUser())) return setNote('Sign in first (More page).');
    if (!upi) return setNote('Payments are not open yet.');
    const code = `ASC${Date.now().toString(36).slice(-6).toUpperCase()}`;
    remember({ id: d.id, code });
    window.location.href = `upi://pay?pa=${encodeURIComponent(upi)}&pn=ASCEND&am=${d.price}&cu=INR&tn=${code}`;
  };
  const paid = async (d) => {
    const user = await currentUser();
    if (!user) return setNote('Sign in first (More page).');
    const { error } = await supabase.from('orders').insert({ uid: user.uid, email: user.email, drop_id: d.id, title: d.title, price: d.price, unlock: d.unlock, code: asking.code });
    if (error) return setNote('Not sent. Check your internet and try again.');
    remember(null);
    reload();
  };

  const cards = drops.filter((d) => Date.parse(d.ends_at) > now && !owned.includes(d.unlock) && !orders.some((o) => o.drop_id === d.id && o.status === 'approved')).map((d) => {
    const s = Math.floor((Date.parse(d.ends_at) - now) / 1000);
    const order = orders.filter((o) => o.drop_id === d.id).sort((a, b) => a.id - b.id).at(-1);
    const status = order?.status;
    const time = [[Math.floor(s / 86400), 'days'], [Math.floor(s / 3600) % 24, 'hrs'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'sec']];
    return (
      <div key={d.id} className="lo mb-3 rounded-[28px] p-4" style={{ background: `radial-gradient(120% 90% at 85% 0%, ${tint(0.35)}, transparent 60%), #0e1628`, border: `1px solid ${tint(0.35)}` }}>
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <span className="rounded-full px-2.5 py-1 text-[11px] font-bold text-white" style={{ background: tint(0.25) }}>Limited offer</span>
            <div className="font-display text-2xl font-bold text-white mt-2 break-words leading-tight">{d.title}</div>
            <div className="text-xs text-slate-400 mt-1">{d.detail}</div>
          </div>
          {d.image && (
            <div className="w-28 h-28 shrink-0 rounded-full flex items-center justify-center" style={{ background: `radial-gradient(circle, ${tint(0.45)}, transparent 70%)` }}>
              <img src={d.image} alt="" className="lo-art w-24 h-24 object-contain" />
            </div>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2 mt-3" aria-label="Time left">
          {time.map(([n, unit]) => (
            <div key={unit} className="rounded-xl bg-white/5 py-1.5 text-center">
              <div className="font-display text-lg font-bold text-white">{String(n).padStart(2, '0')}</div>
              <div className="text-[10px] text-slate-400">{unit}</div>
            </div>
          ))}
        </div>
        {d.price > 0 && (
          <div className="mt-3 text-center text-sm text-white">
            {status === 'approved' ? <b>✅ Unlocked. Find it in the Item Shop.</b>
              : status === 'pending' ? <b>⏳ Payment waiting for approval</b>
              : asking?.id === d.id ? (<>
                <p className="mb-2">Did you pay ₹{d.price}?</p>
                <div className="flex gap-2">
                  <button onClick={() => paid(d)} className="ui-go flex-1 py-2.5 rounded-xl font-bold">Yes, I paid</button>
                  <button onClick={() => remember(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 font-bold">No</button>
                </div>
              </>) : (<>
                {status === 'rejected' && <p className="mb-2 text-red-300">Your last payment was not found.</p>}
                <button onClick={() => pay(d)} className="lo-buy ui-go w-full py-3.5 rounded-2xl font-display text-base font-bold">Buy for ₹{d.price}</button>
              </>)}
            {note && <p role="alert" className="mt-2 text-red-300">{note}</p>}
          </div>
        )}
      </div>
    );
  });

  return (
    <>
      <style>{CSS}</style>
      {cards}
    </>
  );
}
