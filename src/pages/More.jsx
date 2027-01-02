import { SupportBox } from '../components/Chat.jsx';
import { useIsOwner } from '../lib/owner.js';
import Warrior from '../components/Warrior.jsx';
import Account from '../components/Account.jsx';
import { TitleBadge } from '../components/Titles.jsx';
import { HeroArt, heroOf } from './items.jsx';
import { doneCount, levelOf, streakOf } from '../lib/game.js';
import './more.css';

const ICONS = {
  chest: 'M3 10V8a4 4 0 014-4h10a4 4 0 014 4v2zM3 10h18v10H3zM10 10v4h4v-4',
  arena: 'M4 4l11 11M20 4L9 15M6 13l5 5M18 13l-5 5M5 19l2-2M19 19l-2-2',
  shop: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2',
  stats: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  duel: 'M13 2L4 14h7l-1 8 9-12h-7z',
  refer: 'M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9S10 3 7.5 4.500 9 9 12 9zm0 0s2-6 4.500-4.500S15 9 12 9z',
  about: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 11v6M12 7h.01',
  owner: 'M14 7a4 4 0 00-5 5l-6 6 3 3 6-6a4 4 0 005-5l-3 3-3-3z',
  star: 'M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 16.900 6.400 20l1.300-6.200L3 9.500l6.300-.7z',
};
const Symbol = ({ name, className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={ICONS[name]} /></svg>
);
const label = 'text-xs tracking-[0.15em] uppercase text-slate-400 pt-1';

export default function More({ onOpen, state }) {
  const isOwner = useIsOwner();
  const hero = heroOf(state.skin);
  const chest = state.chestDay === state.today ? 'Opened today' : doneCount(state) > 0 ? 'Daily chest ready' : 'Finish 1 quest';
  const system = [
    ['stats', 'Stats', 'Your progress and skills'],
    ['duel', 'Friend Duel', 'Beat a friend, win coins'],
    ['refer', 'Refer & Earn', 'Invite a friend, get coins'],
    ['about', 'About', 'How ASCEND works'],
    isOwner && ['owner', 'Owner', 'Manage your app'],
  ].filter(Boolean);

  return (
    <div className="ui-app view-enter mr space-y-3">
      <button onClick={() => onOpen('profile')} className="mr-hero w-full text-left">
        <div className="relative flex items-center gap-4">
          <span className="mr-portrait shrink-0">
            <span className="mr-halo" />
            <span className="mr-face">{hero ? <HeroArt hero={hero} className="w-full h-full" /> : <Warrior state={state} bare />}</span>
          </span>
          <span className="flex-1 min-w-0">
            <span className="block font-display text-2xl font-bold text-white truncate">{state.name || 'WARRIOR'}</span>
            <span className="block mt-1"><TitleBadge name={state.activeTitle} small /></span>
            <span className="flex gap-2 mt-2 text-[11px] font-bold text-white">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5">Level {levelOf(state)}</span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5">{streakOf(state)} day streak</span>
            </span>
          </span>
          <span className="text-2xl text-white/60">›</span>
        </div>
      </button>

      <h3 className={label}>Realm &amp; rewards</h3>
      <div className="grid grid-cols-2 gap-3">
        {[['chest', 'Loot Chest', chest], ['arena', 'Arena', 'Fight for #1']].map(([id, title, text]) => (
          <button key={id} onClick={() => onOpen(id)} className="mr-card p-4 text-left">
            <span className="mr-orb mb-3"><Symbol name={id} className="w-7 h-7" /></span>
            <span className="block font-bold text-white">{title}</span>
            <span className="block text-xs text-slate-400">{text}</span>
          </button>
        ))}
      </div>
      <button onClick={() => onOpen('shop')} className="mr-card w-full p-4 flex items-center gap-3 text-left">
        <span className="mr-orb"><Symbol name="shop" /></span>
        <span className="flex-1"><span className="block font-bold text-white">Item Shop</span><span className="block text-xs text-slate-400">Heroes, titles, frames and shields</span></span>
        <span className="rounded-full px-3 py-1 text-xs font-bold text-white bg-white/10">{state.coins || 0} coins</span>
      </button>

      <h3 className={label}>System</h3>
      <div className="mr-card overflow-hidden divide-y divide-white/10">
        {system.map(([id, title, text]) => (
          <button key={id} onClick={() => onOpen(id)} className="w-full flex items-center gap-3 p-4 text-left active:bg-white/5">
            <span className="mr-orb mr-small"><Symbol name={id} className="w-5 h-5" /></span>
            <span className="flex-1"><span className="block font-bold text-white">{title}</span><span className="block text-xs text-slate-400">{text}</span></span>
            <span className="text-slate-400">›</span>
          </button>
        ))}
      </div>

      <SupportBox />
      <a data-rate href="https://play.google.com/store/apps/details?id=com.habitascend.app" target="_blank" rel="noreferrer" className="mr-card p-4 flex items-center gap-3 font-bold text-white">
        <span className="mr-orb mr-small"><Symbol name="star" className="w-5 h-5" /></span>Rate the app
      </a>
      <h3 className={label}>Account</h3>
      <Account />
    </div>
  );
}
