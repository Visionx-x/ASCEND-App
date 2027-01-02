import './perf.js';
import PurchaseSync from './components/PurchaseSync.jsx';
import { LimitedBanner } from './components/Hub.jsx';
import { useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import MissionModal from './components/MissionModal.jsx';
import LevelUp from './components/LevelUp.jsx';
import BossLaugh from './components/BossLaugh.jsx';
import Particles from './components/Particles.jsx';
import Login from './components/Login.jsx';
import Alerts from './components/Alerts.jsx';
import Home from './pages/Home.jsx';
import Missions from './pages/Missions.jsx';
import Character from './pages/Character.jsx';
import Refer, { ReferBanner } from './pages/Refer.jsx';
import Duel, { DuelBanner, DuelSync } from './pages/Duel.jsx';
import Stats from './pages/Stats.jsx';
import Profile from './pages/Profile.jsx';
import { TitleShowcase } from './components/Titles.jsx';
import Arena from './pages/Arena.jsx';
import More from './pages/More.jsx';
import About from './pages/About.jsx';
import { AboutExtras } from './components/Legal.jsx';
import Chest from './pages/Chest.jsx';
import Shop from './pages/Shop.jsx';
import Owner from './pages/owner/Owner.jsx';
import { heroOf } from './pages/items.jsx';
import { useIsOwner } from './lib/owner.js';
import { useBackButton } from './lib/back.js';
import * as game from './lib/game.js';
import { loadState, saveState } from './lib/storage.js';
import { playChime } from './lib/sound.js';
import { ATTR_META, TIERS } from './lib/constants.js';
import { askPermission, canRemind, syncReminders } from './lib/reminders.js';
import './theme.css';
import './mobile.css';

export default function App() {
  const [state, setState] = useState(loadState);
  const [tab, setTab] = useState('home');
  const [editing, setEditing] = useState(null); // { mission } while the form is open
  const [levelUp, setLevelUp] = useState(null);
  const [toast, setToast] = useState(null);
  const isOwner = useIsOwner();
  const fx = useRef(null);
  const hero = useRef(null);
  const main = useRef(null);
  const seen = useRef(state.unlocked);

  useEffect(() => saveState(state), [state]);

  // Colour the app to match the current character
  const tierNumber = Math.max(1, TIERS.filter((t) => game.levelOf(state) >= t.minLevel).length);
  useEffect(() => { document.documentElement.dataset.tier = tierNumber; }, [tierNumber]);

  // An equipped hero with its own app colour overrides the tier colours
  const equipped = heroOf(state.skin);
  const themeColor = equipped?.theme ? equipped.themeColor : null;
  useEffect(() => {
    const root = document.documentElement.style;
    if (!themeColor) return undefined;
    const rgb = [1, 3, 5].map((i) => parseInt(themeColor.slice(i, i + 2), 16));
    const shade = (k) => rgb.map((v) => Math.round(v * k));
    root.setProperty('--accent', rgb.join(' '));
    root.setProperty('--accent-2', shade(0.7).join(' '));
    root.setProperty('--app-bg', `rgb(${shade(0.09).join(' ')})`);
    return () => ['--accent', '--accent-2', '--app-bg'].forEach((name) => root.removeProperty(name));
  }, [themeColor]);

  // Announce new achievements
  useEffect(() => {
    const next = game.unlockAchievements(state);
    if (next !== state) return setState(next);
    const fresh = game.ACHIEVEMENTS.find((a) => state.unlocked.includes(a.id) && !seen.current.includes(a.id));
    seen.current = state.unlocked;
    if (fresh) setToast({ text: `UNLOCKED: ${fresh.title}` });
  }, [state]);

  const { reminder, missions, done } = state;
  useEffect(() => { syncReminders(state); }, [reminder, missions, done, state.today]);
  useEffect(() => { main.current.scrollTop = 0; }, [tab]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  // New day while the app is open or resumed
  useEffect(() => {
    const check = () => setState((s) => game.rollover(s));
    const timer = setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  const notify = (text) => setToast({ text });

  const toggle = (id, source) => {
    const current = game.rollover(state);
    const next = game.toggleMission(current, id);
    setState(next);
    if (current.done[id]) return;
    const mission = current.missions.find((m) => m.id === id);
    notify(`+${mission.xp} XP · +${ATTR_META[mission.attribute].short}`);
    const leveled = game.levelOf(next) > game.levelOf(current);
    if (state.settings.soundFx) playChime(leveled ? 'levelup' : 'complete');
    if (state.settings.hapticVisuals && !state.settings.reducedMotion) { const from = source || hero.current; if (from) fx.current.burst(from, hero.current); };
    if (leveled) setLevelUp({ from: game.levelOf(current), to: game.levelOf(next) });
  };

  // Finish the mission when its focus timer runs out, even after reopening the app
  useEffect(() => {
    if (!state.timer) return;
    const t = setTimeout(() => {
      const { id } = state.timer;
      if (game.rollover(state).done[id]) setState((s) => ({ ...s, timer: null }));
      else toggle(id);
    }, Math.max(0, state.timer.endsAt - Date.now()));
    return () => clearTimeout(t);
  }, [state]);

  const patch = (data) => setState((s) => ({ ...s, ...data }));
  const timerProps = {
    timer: state.timer,
    onStart: (mission) => setState((s) => game.startTimer(s, mission)),
    onStop: () => patch({ timer: null }),
  };
  const add = () => setEditing({});
  const changeReminder = async (change) => {
    if (change.on && canRemind() && !(await askPermission())) return notify('ALLOW NOTIFICATIONS IN SETTINGS');
    setState((s) => ({ ...s, reminder: { ...s.reminder, ...change } }));
  };
  const replace = (next, text) => {
    seen.current = next.unlocked || [];
    setState(next);
    notify(text);
  };

  // Back closes a popup first, then goes up one page, then asks twice before exiting
  useBackButton(() => {
    if (editing) setEditing(null);
    else if (levelUp) setLevelUp(null);
    else if (state.laugh) patch({ laugh: null });
    else if (['duel', 'refer', 'about', 'chest', 'shop', 'owner', 'profile', 'arena', 'stats'].includes(tab)) setTab('more');
    else if (tab !== 'home') setTab('home');
    else return false;
    return true;
  }, notify);

  const pages = {
    home: <Home state={state} heroRef={hero} onToggle={toggle} onAdd={add} timerProps={timerProps} />,
    missions: <Missions state={state} onToggle={toggle} onAdd={add} onEdit={(mission) => setEditing({ mission })} timerProps={timerProps} />,
    character: <Character state={state} onTitle={(t) => { patch({ activeTitle: t }); notify('TITLE EQUIPPED'); }} />,
    stats: <Stats state={state} />,
    arena: <Arena state={state} />,
    more: <More onOpen={setTab} state={state} />,
    about: <About onBack={() => setTab('more')} />,
    chest: <Chest state={state} onPatch={patch} onBack={() => setTab('more')} />,
    duel: <Duel state={state} onBack={() => setTab('more')} />,
    refer: <Refer state={state} onCoins={(n) => setState((s) => ({ ...s, coins: Math.max(0, (s.coins || 0) + n) }))} onBack={() => setTab('more')} notify={notify} />,
    shop: <Shop state={state} onPatch={patch} onBack={() => setTab('more')} notify={notify} />,
    owner: isOwner && <Owner state={state} onPatch={patch} onBack={() => setTab('more')} notify={notify} />,
    profile: (
      <Profile
        state={state}
        notify={notify}
        onPatch={patch}
        onReminder={changeReminder}
        onRestore={(next) => replace(next, 'BACKUP RESTORED')}
        onSetting={(key) => setState((s) => ({ ...s, settings: { ...s.settings, [key]: !s.settings[key] } }))}
        onReset={(kind) => {
          if (!window.confirm('This erases your current progress. Continue?')) return;
          replace(game.unlockAchievements(kind === 'fresh' ? game.freshState() : game.initialState()), 'PROGRESS RESET');
          setTab('home');
        }}
      />
    ),
  };

  return (
    <div className="desktop-backdrop fixed inset-0 -z-0 flex items-center justify-center">
      <div className={`app-shell flex flex-col ${state.settings.reducedMotion ? 'reduced-motion' : ''}`}>
        <Particles ref={fx} ambient={state.settings.ambientParticles && !state.settings.reducedMotion} />
        <Header state={state} onProfile={() => setTab('profile')} onOpen={setTab} />
        <main ref={main} className="app-scroll flex-1 relative z-10 px-4 pt-3 pb-24"><PurchaseSync state={state} onPatch={patch} /><DuelSync state={state} />{tab === 'home' && <LimitedBanner owned={state.owned} onPatch={patch} />}{tab === 'profile' && <TitleShowcase title={state.activeTitle} still={state.settings.reducedMotion} />}{pages[tab]}{tab === 'about' && <AboutExtras />}</main>
        <BottomNav active={tab} onChange={setTab} onAdd={add} />
        {editing && (
          <MissionModal
            mission={editing.mission}
            onClose={() => setEditing(null)}
            onSave={(data) => { setState((s) => game.saveMission(s, data)); setEditing(null); notify(editing.mission ? 'MISSION SAVED' : 'NEW MISSION ADDED'); }}
            onDelete={(id) => { if (!window.confirm('Delete this mission?')) return; setState((s) => game.deleteMission(s, id)); setEditing(null); notify('MISSION REMOVED'); }}
          />
        )}
        {levelUp && <LevelUp state={state} fromLevel={levelUp.from} level={levelUp.to} onClose={() => setLevelUp(null)} />}
        {state.laugh && !levelUp && <BossLaugh laugh={state.laugh} boss={game.bossOf(state)} onClose={() => patch({ laugh: null })} />}
        {toast && <div role="status" className="absolute bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full glass-card-emerald text-xs font-display tracking-wider text-emerald-glow whitespace-nowrap">{toast.text}</div>}
        <Login />
        <Alerts still={state.settings.reducedMotion} onOpen={setTab} onCoins={(n) => setState((s) => ({ ...s, coins: Math.max(0, (s.coins || 0) + n) }))} />
      </div>
    </div>
  );
}