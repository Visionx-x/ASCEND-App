import { SupportBox } from '../components/Chat.jsx';
import { useIsOwner } from '../lib/owner.js';
import Icon from '../components/Icon.jsx';
import Warrior from '../components/Warrior.jsx';
import Account from '../components/Account.jsx';
import { HeroArt, heroOf } from './items.jsx';
import { doneCount } from '../lib/game.js';

const label = 'text-xs tracking-[0.15em] uppercase text-slate-400 pt-1';
const card = (c) => ({ background: `linear-gradient(145deg, ${c}38, #10141f 75%)`, border: `1px solid ${c}66`, boxShadow: `0 0 20px ${c}22` });
const badge = (c) => ({ color: c, border: `1px solid ${c}66`, background: `${c}22` });

export default function More({ onOpen, state }) {
  const isOwner = useIsOwner();
  const hero = heroOf(state.skin);
  const chest = state.chestDay === state.today ? 'Opened today' : doneCount(state) > 0 ? 'Daily chest ready' : 'Finish 1 quest';
  const row = (id, icon, title, text) => (
    <button key={id} onClick={() => onOpen(id)} className="w-full flex items-center gap-3 p-4 text-left active:bg-white/5">
      <span className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-xl"><Icon e={icon} /></span>
      <span className="flex-1"><span className="block font-bold text-white">{title}</span><span className="block text-xs text-slate-400">{text}</span></span>
      <span className="text-slate-400">›</span>
    </button>
  );
  const tile = (id, icon, title, text, tag, color) => (
    <button onClick={() => onOpen(id)} className="ui-card rounded-3xl p-4 text-left" style={card(color)}>
      <span className="absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold" style={badge(color)}>{tag}</span>
      <span className="block text-4xl mb-4"><Icon e={icon} /></span>
      <span className="block font-bold text-white">{title}</span>
      <span className="block text-xs text-slate-300">{text}</span>
    </button>
  );

  return (
    <div className="ui-app view-enter space-y-3">
      <button onClick={() => onOpen('profile')} className="ui-card w-full rounded-3xl p-4 flex items-center gap-4 text-left" style={card('#2dd4a7')}>
        <span className="w-24 h-24 shrink-0 rounded-full overflow-hidden border-2 border-white/20 bg-black/40 flex items-center justify-center">
          {hero ? <HeroArt hero={hero} className="w-full h-full" /> : <Warrior state={state} bare />}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-2xl font-bold text-white">Profile</span>
          <span className="block text-xs text-slate-300">Hero ID, avatars and backup</span>
          <span className="inline-block mt-2 rounded-full px-3 py-0.5 text-[10px] font-bold text-slate-300 bg-white/10">● SAVED ON DEVICE</span>
        </span>
        <span className="text-slate-400">›</span>
      </button>

      <h3 className={label}>Realm &amp; rewards</h3>
      <div className="grid grid-cols-2 gap-3">
        {tile('chest', '🎁', 'Loot Chest', chest, 'FREE', '#f2b63d')}
        {tile('arena', '⚔️', 'Arena', 'Top heroes per stage', 'RANKED', '#f0525f')}
      </div>
      <button onClick={() => onOpen('shop')} className="ui-card w-full rounded-3xl p-4 flex items-center gap-3 text-left" style={card('#a174ff')}>
        <span className="text-4xl"><Icon e="🛡" /></span>
        <span className="flex-1"><span className="block font-bold text-white">Item Shop</span><span className="block text-xs text-slate-300">Heroes, titles, frames and shields</span></span>
        <span className="rounded-full px-3 py-1 text-xs font-bold text-white bg-white/15">{state.shields} Shields</span>
        <span className="text-slate-400">›</span>
      </button>

      <h3 className={label}>System</h3>
      <div className="ui-panel rounded-3xl overflow-hidden divide-y divide-white/10">
        {row('stats', '📊', 'Stats', 'Your progress and skills')}
        {row('about', 'ℹ️', 'About', 'How ASCEND works')}
        {isOwner && row('owner', '🛠️', 'Owner', 'Add heroes and titles')}
      </div>

      <SupportBox />
      <a data-rate href="https://play.google.com/store/apps/details?id=com.habitascend.app" target="_blank" rel="noreferrer" className="ui-panel block rounded-3xl p-5 font-bold text-white">⭐ Rate the app</a>
      <h3 className={label}>Account</h3>
      <Account />
    </div>
  );
}