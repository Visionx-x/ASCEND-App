import { useEffect, useState } from 'react';
import { watchUser } from '../cloud.js';

export function useIsOwner() {
  const [owner, setOwner] = useState(false);
  useEffect(() => watchUser((user) => setOwner(!!user?.emailVerified && user.email === 'yashkiller00@gmail.com')), []);
  return import.meta.env.DEV || owner;
}
