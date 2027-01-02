import { startCatalog } from '../lib/catalog.js';
/* Heroes and new titles come from the Owner page, saved in src/data/custom.json */
import custom from '../data/custom.json';

export const RARITY = { Rare: '#3896ff', Epic: '#af82ff', Legendary: '#ffc83d', Mythic: '#ff4d6d' };

const TITLE_LIST = [['Night Owl', 'Rare', 250], ['Iron Will', 'Rare', 400], ['Boss Slayer', 'Epic', 900], ['Unbreakable', 'Epic', 1200], ['Shadow Monarch', 'Legendary', 2200], ['The Chosen One', 'Mythic', 3500]]
  .map(([name, rarity, price]) => ({ name, rarity, price }));
const FRAMES = [['neon', 'Neon Ring', 'Rare', 350], ['royal', 'Royal Gold', 'Legendary', 1800], ['inferno', 'Inferno', 'Mythic', 3000]];

export const CATALOG = {
  Heroes: custom.heroes.map((h) => ({ ...h, id: `hero:${h.id}`, key: 'skin', value: h.id })),
  Titles: [...TITLE_LIST, ...custom.titles].map((t) => ({ ...t, id: `title:${t.name}`, key: 'activeTitle', value: t.name })),
  Frames: FRAMES.map(([id, name, rarity, price]) => ({ id: `frame:${id}`, key: 'frame', value: id, name, rarity, price })),
};

startCatalog(CATALOG);

export const heroOf = (id) => CATALOG.Heroes.find((h) => h.value === id);
export const frameOf = (id) => CATALOG.Frames.find((f) => f.value === id);
export const frameStyle = (id) => {
  const f = frameOf(id);
  return f ? { border: `3px ${id === 'royal' ? 'double' : 'solid'} ${RARITY[f.rarity]}`, boxShadow: `0 0 18px ${RARITY[f.rarity]}, inset 0 0 12px ${RARITY[f.rarity]}66` } : undefined;
};

/* The picture, sized as the owner chose, with an optional animation every few seconds */
const ART_CSS = `
.ha-flip{animation:haFlip var(--every) ease-in-out infinite}
@keyframes haFlip{0%,80%{transform:rotateY(0)}100%{transform:rotateY(360deg)}}
.ha-pulse{animation:haPulse var(--every) ease-in-out infinite}
@keyframes haPulse{0%,80%,100%{transform:scale(1)}90%{transform:scale(1.1)}}
.ha-shake{animation:haShake var(--every) linear infinite}
@keyframes haShake{0%,80%,100%{transform:translateX(0)}84%,92%{transform:translateX(-6px) rotate(-3deg)}88%,96%{transform:translateX(6px) rotate(3deg)}}
.ha-shine{position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 40%,#ffffff99 50%,transparent 60%) no-repeat;background-size:250% 100%;background-position:150% 0;animation:haShine var(--every) ease-in-out infinite}
@keyframes haShine{0%,75%{background-position:150% 0}100%{background-position:-50% 0}}
.reduced-motion .ha-flip,.reduced-motion .ha-pulse,.reduced-motion .ha-shake{animation:none}
.reduced-motion .ha-shine{display:none}
@media (prefers-reduced-motion:reduce){.ha-flip,.ha-pulse,.ha-shake{animation:none}.ha-shine{display:none}}
`;

export function HeroArt({ hero, className }) {
  const fill = hero.fit === 'cover';
  const src = hero.src || `${import.meta.env.BASE_URL}heroes/${hero.file}`;
  const pos = `50% ${hero.posY ?? 50}%`;
  return (
    <div className={`${className} relative`} style={{ perspective: 600, aspectRatio: '3 / 4', '--every': `${hero.every || 5}s` }}>
      <style>{ART_CSS}</style>
      <div className={`relative w-full h-full ${fill ? 'overflow-hidden rounded-2xl' : ''} ${hero.anim && hero.anim !== 'shine' ? `ha-${hero.anim}` : ''}`}>
        <img src={src} alt={hero.name} className={`w-full h-full ${fill ? 'object-cover' : 'object-contain'}`}
          style={{ objectPosition: pos, transform: `scale(${hero.zoom || 1})`, transformOrigin: pos, filter: fill ? undefined : `drop-shadow(0 8px 14px ${hero.color}88)` }} />
        {hero.anim === 'shine' && <span className="ha-shine" />}
      </div>
    </div>
  );
}
