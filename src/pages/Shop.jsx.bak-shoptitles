import Icon from '../components/Icon.jsx';
import { useState } from 'react';
import { MAX_SHIELDS } from './Chest.jsx';
import { CATALOG, HeroArt, RARITY, frameStyle } from './items.jsx';

const SHIELD_PRICE = 150;

export default function Shop({ state, onPatch, onBack, notify }) {
  const [tab, setTab] = useState('Heroes');
  const [asking, setAsking] = useState(null);
  const coins = state.coins || 0;
  const owned = state.owned || [];
  const full = state.shields >= MAX_SHIELDS;
  const all = [...CATALOG.Heroes, ...CATALOG.Titles, ...CATALOG.Frames];
  const mine = all.filter((i) => owned.includes(i.id));
  const list = tab === 'Mine' ? mine : (CATALOG[tab] || []).filter((i) => !i.hidden || owned.includes(i.id));

  const press = (item) => {
    if (owned.includes(item.id)) {
      const on = state[item.key] === item.value;
      if (on && item.key === 'activeTitle') return;
      return onPatch({ [item.key]: on ? null : item.value });
    }
    if (coins < item.price) return notify(`${item.price - coins} MORE COINS NEEDED`);
    if (asking !== item.id) return setAsking(item.id);
    setAsking(null);
    onPatch({ coins: coins - item.price, owned: [...owned, item.id], [item.key]: item.value });
    notify(`${item.name.toUpperCase()} UNLOCKED`);
  };
  const buyShield = () => {
    onPatch({ coins: coins - SHIELD_PRICE, shields: state.shields + 1 });
    notify('SHIELD BOUGHT');
  };

  return (
    <div className="ui-app view-enter space-y-4">
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="ui-panel rounded-full px-4 py-2 text-xs text-slate-200">‹ Back</button>
        <span className="ui-panel rounded-full px-4 py-2 text-sm font-bold text-gold"><Icon e="🪙" /> {coins}</span>
      </div>
      <div>
        <h2 className="font-display text-3xl font-bold text-white">Item Shop</h2>
        <p className="text-xs text-slate-400">You own {mine.length} {mine.length === 1 ? 'item' : 'items'}</p>
      </div>
      <div className="flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {[['Heroes', 'Heroes'], ['Titles', 'Titles'], ['Frames', 'Frames'], ['Shields', 'Shields'], ['Mine', `My items (${mine.length})`]].map(([id, label]) => (
          <button key={id} onClick={() => { setTab(id); setAsking(null); }} aria-pressed={tab === id} className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold ${tab === id ? 'ui-go' : 'ui-panel text-slate-300'}`}>{label}</button>
        ))}
      </div>

      {tab === 'Shields' ? (
        <section className="ui-panel rounded-3xl p-6 text-center">
          <div className="text-4xl">{state.shields ? Array.from({ length: state.shields }, (_, i) => <Icon key={i} e="🛡" />) : '—'}</div>
          <p className="text-sm text-slate-300 my-3">{state.shields} of {MAX_SHIELDS} shields. A shield can save a missed day.</p>
          <button onClick={buyShield} disabled={full || coins < SHIELD_PRICE} className="ui-go w-full py-3 rounded-2xl font-display font-bold disabled:opacity-40">{full ? 'Shields full' : `Buy for ${SHIELD_PRICE} coins`}</button>
        </section>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {!list.length && <p className="col-span-2 text-center text-sm text-slate-400 py-8">{tab === 'Mine' ? 'You do not own any items yet.' : 'Nothing here yet.'}</p>}
          {list.map((item) => {
            const color = RARITY[item.rarity];
            const got = owned.includes(item.id);
            const on = got && state[item.key] === item.value;
            return (
              <section key={item.id} className="relative rounded-3xl p-3 text-center flex flex-col" style={{ background: `linear-gradient(170deg, ${color}33, #0e1628 65%)`, border: `1px solid ${on ? color : `${color}40`}`, boxShadow: on ? `0 0 18px ${color}66` : 'none' }}>
                {got && <span aria-label="Owned" className="absolute right-2 top-2 z-10 w-6 h-6 rounded-full bg-emerald-500 text-white text-sm font-bold flex items-center justify-center">✓</span>}
                <div className="text-[11px] font-bold text-left" style={{ color }}>{item.rarity}</div>
                <div className="h-36 flex items-center justify-center">
                  {item.key === 'skin' && <HeroArt hero={item} className="h-32 w-full" />}
                  {item.key === 'activeTitle' && <span className="font-display text-lg font-bold" style={{ color }}>« {item.name} »</span>}
                  {item.key === 'frame' && <div className="w-16 h-16 rounded-2xl" style={frameStyle(item.value)} />}
                </div>
                <div className="font-display text-sm font-bold text-white">{item.name}</div>
                <div className="text-[10px] text-slate-400 mb-2 flex-1">{item.move && `Move: ${item.move}`}</div>
                <button onClick={() => press(item)} className={`w-full py-2.5 rounded-2xl text-xs font-bold ${got || coins >= item.price ? 'ui-go' : 'bg-white/10 text-slate-300'}`}>
                  {on ? 'Equipped' : got ? 'Equip' : asking === item.id ? 'Tap to confirm' : <><Icon e="🪙" /> {item.price}</>}
                </button>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
