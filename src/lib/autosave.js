import { loadFromCloud, saveToCloud, watchUser } from '../cloud.js';
import { loadState, migrate, saveState } from './storage.js';

let uid = null;
let ready = false; // never upload before checking what is already online
let busy = false;
let last = '';

async function sync() {
  if (!uid || busy) return;
  busy = true;
  try {
    const local = loadState();
    if (!ready) {
      const cloud = await loadFromCloud();
      const previous = localStorage.getItem('ascend_uid');
      if (cloud && (cloud.totalXP > local.totalXP || (previous && previous !== uid))) {
        if (!window.confirm('Restore your online progress on this device?')) { uid = null; return; }
        saveState(migrate(cloud));
        localStorage.setItem('ascend_uid', uid);
        setTimeout(() => window.location.reload(), 800);
        uid = null;
        return;
      }
      localStorage.setItem('ascend_uid', uid);
      ready = true;
    }
    const text = JSON.stringify(local);
    if (text !== last) {
      await saveToCloud(local);
      last = text;
    }
  } catch (e) {
    console.error('Auto save:', e);
  } finally {
    busy = false;
  }
}

watchUser((user) => { uid = user?.uid || null; ready = false; last = ''; sync(); });
setInterval(sync, 10000);
document.addEventListener('visibilitychange', sync);
