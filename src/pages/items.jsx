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

export const heroOf = (id) => CATALOG.Heroes.find((h) => h.value === id);
export const frameOf = (id) => CATALOG.Frames.find((f) => f.value === id);
export const frameStyle = (id) => {
  const f = frameOf(id);
  return f ? { border: `3px ${id === 'royal' ? 'double' : 'solid'} ${RARITY[f.rarity]}`, boxShadow: `0 0 18px ${RARITY[f.rarity]}, inset 0 0 12px ${RARITY[f.rarity]}66` } : undefined;
};

export function HeroArt({ hero, className }) {
  return <img src={`${import.meta.env.BASE_URL}heroes/${hero.file}`} alt={hero.name} className={`${className} object-contain object-bottom`} style={{ filter: `drop-shadow(0 8px 14px ${hero.color}88)` }} />;
}