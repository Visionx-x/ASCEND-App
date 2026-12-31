let ctx;

export function playChime(type) {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const up = type === 'levelup';
    const now = ctx.currentTime;
    const len = up ? 0.45 : 0.22;
    osc.type = up ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(up ? 440 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(up ? 880 : 780, now + (up ? 0.3 : 0.14));
    gain.gain.setValueAtTime(up ? 0.08 : 0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + len);
    osc.start(now);
    osc.stop(now + len);
  } catch {
    // audio unavailable
  }
}
