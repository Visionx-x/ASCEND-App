import { createPortal } from 'react-dom';
import { frameStyle } from '../pages/items.jsx';
import './frames.css';

// The original ring, with a gentle glow and a slow glint. Fills a square parent.
export function FrameArt({ id }) {
  const style = frameStyle(id);
  if (!style) return null;
  return <span aria-hidden="true" className="fr-ring" style={style} />;
}

// Full-screen preview with the player's own character inside the frame
export function FrameRoom({ item, action, onClose, children }) {
  return createPortal(
    <div role="dialog" aria-label={`${item.name} frame`} className="fr-screen" onTouchStart={(e) => e.stopPropagation()} onTouchEnd={(e) => e.stopPropagation()}>
      <button onClick={onClose} className="self-end rounded-full bg-white/10 px-4 py-1.5 text-xs text-slate-200">Close</button>
      <div className="relative mx-auto w-52 h-52 my-10">
        <div className="absolute inset-0 rounded-full overflow-hidden flex items-center justify-center bg-black/60" style={{ clipPath: 'circle(50%)' }}>{children}</div>
        <FrameArt id={item.value} />
      </div>
      <div className="text-center">
        <div className="font-display text-3xl font-bold text-white">{item.name}</div>
        <div className="text-xs font-bold text-amber-300">{item.rarity} frame</div>
      </div>
      {action}
    </div>,
    document.body,
  );
}
