import Warrior from '../components/Warrior.jsx';
import { FrameArt, FrameRoom } from '../components/Frame.jsx';
import { heroOf } from './items.jsx';
import Icon from '../components/Icon.jsx';
import { useState } from 'react';
import { MAX_SHIELDS } from './Chest.jsx';
import { CATALOG, HeroArt, RARITY } from './items.jsx';
import { Emblem, Gallery, TitleBadge } from '../components/Titles.jsx';

const SHIELD_PRICE = 150;

export default function Shop({ state, onPatch, onBack, notify }) {
  const [tab, setTab] = useState('Heroes');
  const [asking, setAsking] = useState(null);
  const [framed, setFramed] = useState(null); // frame being previewed
  const hero = heroOf(state.skin);
  const face = hero ? <HeroArt hero={hero} className="w-full h-full" /> : <Warrior state={state} bare />;
  const [preview, setPreview] = useState(null); // title shown in the room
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
  // Buy or equip from inside the Title Room
  const roomButton = (name) => {
    const item = CATALOG.Titles.find((t) => t.value === name);
    if (!item) return null;
    const got = owned.includes(item.id);
    const on = state.activeTitle === item.value;
    const short = item.price - coins;
    const label = on ? 'Equipped' : got ? 'Equip' : short > 0 ? `${short} more coins needed` : asking === item.id ? 'Tap again to confirm' : `Buy for ${item.price} coins`;
    return <button onClick={() => press(item)} disabled={on || (!got && short > 0)} className="ui-go w-full py-3.5 rounded-2xl font-display font-bold disabled:opacity-50">{label}</button>;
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
                  {item.key === 'activeTitle' && (
                    <button onClick={() => { setAsking(null); setPreview(item.value); }} aria-label={`View ${item.name}`} className="tt-card w-full h-full flex flex-col items-center justify-center gap-1">
                      <Emblem name={item.value} className="w-24" />
                      <TitleBadge name={item.value} small />
                      <span className="text-[10px] text-slate-400">Tap to view in 3D</span>
                    </button>
                  )}
                  {item.key === 'frame' && (
                    <button onClick={() => { setAsking(null); setFramed(item); }} aria-label={`View ${item.name}`} className="relative w-20 h-20 active:scale-95">
                      <span className="absolute inset-0 rounded-full overflow-hidden flex items-center justify-center bg-black/50" style={{ clipPath: 'circle(50%)' }}>{face}</span>
                      <FrameArt id={item.value} />
                    </button>
                  )}
                </div>
                {item.key !== 'activeTitle' && <div className="font-display text-sm font-bold text-white">{item.name}</div>}
                <div className="text-[10px] text-slate-400 mb-2 flex-1">{item.move && `Move: ${item.move}`}</div>
                <button onClick={() => press(item)} className={`w-full py-2.5 rounded-2xl text-xs font-bold ${got || coins >= item.price ? 'ui-go' : 'bg-white/10 text-slate-300'}`}>
                  {on ? 'Equipped' : got ? 'Equip' : asking === item.id ? 'Tap to confirm' : <><Icon e="🪙" /> {item.price}</>}
                </button>
              </section>
            );
          })}
        </div>
      )}
      {preview && <Gallery start={preview} still={state.settings.reducedMotion} onClose={() => { setPreview(null); setAsking(null); }} action={roomButton} />}
      {framed && (
        <FrameRoom item={framed} onClose={() => { setFramed(null); setAsking(null); }} action={
          <button onClick={() => press(framed)} disabled={!owned.includes(framed.id) && coins < framed.price} className="ui-go w-full py-3.5 rounded-2xl font-display font-bold disabled:opacity-50">
            {owned.includes(framed.id) ? (state.frame === framed.value ? 'Remove frame' : 'Equip') : coins < framed.price ? `${framed.price - coins} more coins needed` : asking === framed.id ? 'Tap again to confirm' : `Buy for ${framed.price} coins`}
          </button>
        }>{face}</FrameRoom>
      )}
    </div>
  );
}
