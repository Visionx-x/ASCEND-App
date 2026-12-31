import { rankFor } from '../lib/game.js';

export default function LevelUpModal({ level, onClose }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-6">
      <div className="relative w-full max-w-xs glass-card-emerald rounded-3xl p-6 text-center overflow-hidden view-enter">
        <div className="absolute -inset-10 rounded-full border border-emerald-glow/20 spin-slow pointer-events-none" />
        <div className="relative">
          <h2 className="font-display text-4xl font-bold tracking-wider text-white glow-emerald-text">LEVEL UP!</h2>
          <p className="font-display text-6xl font-bold text-emerald-glow my-2">{level}</p>
          <p className="text-xs text-slate-300 font-medium">{rankFor(level)} · AURA ENHANCED</p>
          <button onClick={onClose} className="mt-5 w-full py-2.5 rounded-xl font-display font-bold tracking-widest text-xs bg-emerald-glow text-[#06120D]">CONTINUE ASCENSION</button>
        </div>
      </div>
    </div>
  );
}
