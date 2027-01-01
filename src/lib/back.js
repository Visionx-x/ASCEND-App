import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';

/* Android back button. onBack returns true when it closed or left something. */
export function useBackButton(onBack, notify) {
  const latest = useRef();
  const lastPress = useRef(0);
  latest.current = { onBack, notify };

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    const listener = NativeApp.addListener('backButton', () => {
      if (latest.current.onBack()) return;
      if (Date.now() - lastPress.current < 2000) NativeApp.exitApp();
      else {
        lastPress.current = Date.now();
        latest.current.notify('PRESS BACK AGAIN TO EXIT');
      }
    });
    return () => { listener.then((l) => l.remove()); };
  }, []);
}
