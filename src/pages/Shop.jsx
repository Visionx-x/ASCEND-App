import { useState } from 'react';
import { MAX_SHIELDS } from './Chest.jsx';
import { CATALOG, HeroArt, RARITY, frameStyle } from './items.jsx';

const SHIELD_PRICE = 150;

export default function Shop({ state, onPatch, onBack, notify }) {
  const [tab, setTab] = useState('Heroes');
  const [asking, setAsking] = useState(null); // item waiting for a second tap
  const coins = state.coins || 0;
  const owned = state.owned || [];
  const full = state.shields >= MAX_SHIELDS;

  const press = (item) => {
    if (owned.includes(item.id)) {
      const on = state[item.key] === item.value;
      // a title can be swapped on the Character page, so it is never cleared here
      if (on && item.key === 'activeTitle') return;
      onPatch({ [item.key]: on ? null : item.value });
      return;
    }
    // a real limit needs an online counter, so released apps do not sell limited items yet
    if (item.limit && !import.meta.env.DEV) return notify('LIMITED ITEMS OPEN SOON');
    if (coins < item.price) return notify(`${item.price - coins} MORE COINS NEEDED`);
    if (asking !== item.id) return setAsking(item.id);
    setAsking(null);
    onPatch({ coins: coins - item.price, owned: [...owned, item.id], [item.key]: item.value });
    notify(`${item.name.toUpperCase()} UNLOCKED`);
  };

  const buyShield = () => {
    if (full || coins < SHIELD_PRICE) return;
    onPatch({ coins: coins - SHIELD_PRICE, shields: state.shields + 1 });
    notify('SHIELD BOUGHT');
  };

  return (
    <div className="ui-app view-enter space-y-4">
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="ui-panel rounded-full px-4 py-2 text-xs text-slate-200">‹ Back</button>
        <span className="ui-panel rounded-full px-4 py-2 text-sm font-bold text-gold">🪙 {coins}</span>
      </div>
      <h2 className="font-display text-2xl font-bold text-white">Item Shop</h2>

      <div className="ui-panel rounded-2xl p-1 flex gap-1">
        {['Heroes', 'Titles', 'Frames', 'Shields'].map((t) => (
          <button key={t} onClick={() => { setTab(t); setAsking(null); }} aria-pressed={tab === t} className={`flex-1 py-2 rounded-xl text-xs font-display font-bold ${tab === t ? 'ui-go' : 'text-slate-300'}`}>{t}</button>
        ))}
      </div>

      {tab === 'Shields' ? (
        <section className="ui-panel rounded-3xl p-6 text-center">
          <div className="text-4xl">{'🛡️'.repeat(state.shields) || '—'}</div>
          <p className="text-sm text-slate-300 my-3">{state.shields} of {MAX_SHIELDS} shields. A shield can save a missed day.</p>
          <button onClick={buyShield} disabled={full || coins < SHIELD_PRICE} className="ui-go w-full py-3 rounded-2xl font-display font-bold disabled:opacity-40">{full ? 'SHIELDS FULL' : `BUY FOR ${SHIELD_PRICE} COINS`}</button>
        </section>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {!CATALOG[tab].length && <p className="col-span-2 text-center text-sm text-slate-400 py-6">Nothing here yet.</p>}
          {CATALOG[tab].filter((i) => !i.hidden || owned.includes(i.id)).map((item) => {
            const color = RARITY[item.rarity];
            const got = owned.includes(item.id);
            const on = got && state[item.key] === item.value;
            return (
              <section key={item.id} className="ui-card rounded-3xl p-3 text-center flex flex-col" style={{ background: `radial-gradient(circle at 50% 20%, ${color}55, #0a1020 70%)`, border: `1px solid ${on ? color : `${color}55`}` }}>
                <div className="text-[11px] font-bold" style={{ color }}>{item.rarity}</div>
                {item.limit > 0 && <div className="mx-auto mt-1 rounded-full border border-gold/60 bg-gold/15 px-2 text-[10px] font-bold text-gold">Limited · {item.limit} copies</div>}
                <div className={`${tab === 'Heroes' ? 'h-40' : 'h-24'} flex items-center justify-center`}>
                  {tab === 'Heroes' && <HeroArt hero={item} className="h-36 w-full" />}
                  {tab === 'Titles' && <span className="font-display text-lg font-bold" style={{ color, textShadow: `0 0 12px ${color}` }}>« {item.name} »</span>}
                  {tab === 'Frames' && <div className="w-16 h-16 rounded-2xl" style={frameStyle(item.value)} />}
                </div>
                <div className="font-display text-sm font-bold text-white">{item.name}</div>
                <div className="text-[10px] text-slate-300 mb-2 flex-1">{item.move && `Move: ${item.move}`}</div>
                <button onClick={() => press(item)} className={`w-full py-2 rounded-xl text-xs font-bold ${got || coins >= item.price ? 'ui-go' : 'bg-white/10 text-slate-300'}`}>
                  {on ? '✓ Equipped' : got ? 'Equip' : asking === item.id ? 'Tap to confirm' : item.limit && !import.meta.env.DEV ? 'Coming soon' : `🪙 ${item.price}`}
                </button>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}