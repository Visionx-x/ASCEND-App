import { ATTR_META } from '../lib/constants.js';

export default function RadarChart({ attributes }) {
  const keys = Object.keys(attributes);
  const at = (i, r) => {
    const a = (Math.PI * 2 * i) / keys.length - Math.PI / 2;
    return [110 + Math.cos(a) * r, 105 + Math.sin(a) * r];
  };
  const ring = (r) => keys.map((_, i) => at(i, r).join(',')).join(' ');
  const values = keys.map((k, i) => at(i, Math.max(16, Math.min(1, Math.floor(attributes[k].points / 100) / 20) * 72)));
  return (
    <svg viewBox="0 0 220 210" className="w-full max-w-[230px] mx-auto">
      <polygon points={ring(72)} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.12)" />
      <polygon points={ring(40)} fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
      <polygon points={values.map((p) => p.join(',')).join(' ')} fill="rgba(0,255,156,0.18)" stroke="#00FF9C" strokeWidth="2" />
      {keys.map((k, i) => (
        <g key={k}>
          <circle cx={values[i][0]} cy={values[i][1]} r="3.5" fill="#00FF9C" />
          <text x={at(i, 90)[0]} y={at(i, 90)[1] + 3} textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Rajdhani" fontWeight="700">{ATTR_META[k].short}</text>
        </g>
      ))}
    </svg>
  );
}
