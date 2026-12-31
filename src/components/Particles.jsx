import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

// One canvas for ambient dots and the XP burst
const Particles = forwardRef(function Particles({ ambient }, ref) {
  const canvas = useRef(null);
  const burst = useRef([]);
  const showAmbient = useRef(ambient);
  showAmbient.current = ambient;

  useImperativeHandle(ref, () => ({
    burst(source, target) {
      const base = canvas.current.getBoundingClientRect();
      const centre = (el) => {
        const r = el.getBoundingClientRect();
        return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2];
      };
      const [x, y] = centre(source);
      const [tx, ty] = target ? centre(target) : [base.width * 0.2, base.height * 0.36];
      for (let i = 0; i < 16; i++) {
        burst.current.push({ x, y, tx, ty, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6 - 2, r: Math.random() * 3 + 2, life: 1, color: i % 3 ? '#00FF9C' : '#D4AF37' });
      }
    },
  }));

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    let dots = [];
    let frame;
    const resize = () => {
      el.width = el.clientWidth;
      el.height = el.clientHeight;
      dots = Array.from({ length: 26 }, () => ({ x: Math.random() * el.width, y: Math.random() * el.height, r: Math.random() * 1.8 + 0.6, vx: (Math.random() - 0.5) * 0.14, vy: -(Math.random() * 0.28 + 0.08), a: Math.random() * 0.45 + 0.15 }));
    };
    const circle = (p, r, color, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    const tick = () => {
      ctx.clearRect(0, 0, el.width, el.height);
      if (showAmbient.current) {
        for (const p of dots) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) p.y = el.height + 10;
          circle(p, p.r, '#00FF9C', p.a);
        }
      }
      burst.current = burst.current.filter((p) => (p.life -= 0.028) > 0);
      for (const p of burst.current) {
        p.x += (p.tx - p.x) * 0.1 + p.vx;
        p.y += (p.ty - p.y) * 0.1 + p.vy;
        p.vx *= 0.9;
        p.vy *= 0.9;
        circle(p, p.r * p.life, p.color, p.life);
      }
      frame = requestAnimationFrame(tick);
    };
    resize();
    tick();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvas} className="absolute inset-0 w-full h-full pointer-events-none z-40" />;
});

export default Particles;
