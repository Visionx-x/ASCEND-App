import { useEffect, useRef, useState } from 'react';

export const calm = (state) => state.settings.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Numbers roll up to their new value
export function useCount(value) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 700));
      from.current = Math.round(a + (value - a) * (1 - (1 - t) ** 3));
      setShown(from.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

// The hero leans toward your finger
export const tilt = {
  onPointerMove: (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.transform = `perspective(600px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
  },
  onPointerUp: (e) => { e.currentTarget.style.transform = ''; },
  onPointerLeave: (e) => { e.currentTarget.style.transform = ''; },
  onPointerCancel: (e) => { e.currentTarget.style.transform = ''; },
};
