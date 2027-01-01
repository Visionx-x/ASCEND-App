import { useEffect, useState } from 'react';
import { supabase, watchUser } from '../cloud.js';

// Supabase decides who the owner is
export function useIsOwner() {
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    let latest = 0; // ignore answers for an account that has since changed
    const stop = watchUser(async (user) => {
      const request = ++latest;
      setOwner(false);
      if (!user) return;
      const { data, error } = await supabase.rpc('is_owner');
      if (error) console.error(error);
      if (request === latest) setOwner(data === true);
    });
    return () => {
      latest += 1;
      stop();
    };
  }, []);
  return owner;
}