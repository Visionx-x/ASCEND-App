/* Keeps scrolling smooth on phones */
import './perf.css';

const root = document.documentElement;
let timer = 0;

// animations rest while a finger is scrolling
document.addEventListener('scroll', () => {
  if (!timer) root.classList.add('is-scrolling');
  clearTimeout(timer);
  timer = setTimeout(() => { root.classList.remove('is-scrolling'); timer = 0; }, 160);
}, { capture: true, passive: true });

// and while the app is in the background
document.addEventListener('visibilitychange', () => root.classList.toggle('is-hidden', document.hidden));
