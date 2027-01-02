import { useEffect, useState } from 'react';
import { supabase, watchUser } from '../cloud.js';

const KEY = 'ascend-owner'; // remembers the owner's account id on this device
let checked = null; // { uid, owner }: ask the server only once each time the app opens
const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const remember = (uid) => { try { if (uid) localStorage.setItem(KEY, uid); else localStorage.removeItem(KEY); } catch { /* storage full */ } };

// Supabase decides who the owner is. The saved answer only stops the button appearing late;
// the database still checks every owner action.
export function useIsOwner() {
  const [owner, setOwner] = useState(() => checked?.owner ?? !!recall());
  useEffect(() => {
    let latest = 0; // ignore answers for an account that has since changed
    const stop = watchUser(async (user) => {
      const request = ++latest;
      if (!user) { checked = null; remember(null); setOwner(false); return; }
      if (checked?.uid === user.uid) { setOwner(checked.owner); return; }
      setOwner(recall() === user.uid);
      const { data, error } = await supabase.rpc('is_owner');
      if (error) { console.error(error); return; } // offline: keep the saved answer
      checked = { uid: user.uid, owner: data === true };
      remember(data === true ? user.uid : null);
      if (request === latest) setOwner(data === true);
    });
    return () => {
      latest += 1;
      stop();
    };
  }, []);
  return owner;
}
