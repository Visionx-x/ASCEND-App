import { useId } from 'react';
import { TIERS } from '../lib/constants.js';
import { levelOf } from '../lib/game.js';

/* Six original forms. Order matches TIERS: form 1 is the first tier. */
export const FORMS = [
  { main: '#94A3B8', alt: '#E2E8F0', power: 'No armour yet. Only the decision to begin.' },
  { main: '#00FF9C', alt: '#10B981', power: 'Light armour and your first blade.' },
  { main: '#A78BFA', alt: '#22D3EE', power: 'Raw muscle, storm power and lightning.' },
  { main: '#FBBF24', alt: '#FDE68A', power: 'Royal crown, war cape and a giant sword.' },
  { main: '#FF4D4D', alt: '#FF9F43', power: 'Heavy titan armour, horns and a war hammer.' },
  { main: '#00FF9C', alt: '#D4AF37', power: 'The original warrior. The final form.' },
];

const CSS = `
.wf-float{animation:wfFloat 4.5s ease-in-out infinite}
.wf-slow{animation:wfFloat 7s ease-in-out infinite reverse}
.wf-rise{animation:wfRise 4s linear infinite}
.wf-spin{animation:wfSpin 24s linear infinite;transform-origin:130px 120px}
@keyframes wfFloat{50%{transform:translateY(-7px)}}
@keyframes wfRise{0%{transform:translateY(30px);opacity:0}30%{opacity:1}100%{transform:translateY(-90px);opacity:0}}
@keyframes wfSpin{to{transform:rotate(360deg)}}
.reduced-motion [class*="wf-"]{animation:none}
@media (prefers-reduced-motion:reduce){[class*="wf-"]{animation:none}}
`;

/* draws the left half and mirrors it to the right */
const Mirror = ({ children }) => (<>{children}<g transform="translate(260 0) scale(-1 1)">{children}</g></>);

const Head = ({ fill, y = 0 }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M118 100h24l3 26-15 8-15-8z" fill="#1B2128" />
    <path d="M106 66c0-24 10-36 24-36s24 12 24 36c0 22-13 40-24 44-11-4-24-22-24-44z" fill={fill} />
  </g>
);

/* 1. Novice: hoodie, headphones, taped fists */
function Novice({ c, g }) {
  return (<>
    <path d="M62 320l8-126c4-30 30-52 60-56 30 4 56 26 60 56l8 126z" fill={g} stroke="#475569" strokeWidth="1.5" />
    <path d="M96 140c8 24 60 24 68 0l-12-10h-44z" fill="#2B333D" />
    <Head fill="#3A4350" />
    <path d="M104 58c0-26 14-34 28-34 18 0 28 14 24 36-4-12-10-16-18-18-10 10-22 14-34 16z" fill="#12161B" />
    <path d="M102 74c-4-62 60-62 56 0" fill="none" stroke="#64748B" strokeWidth="5" />
    <Mirror><rect x="97" y="66" width="12" height="24" rx="5" fill="#475569" /></Mirror>
    <path d="M115 72h10M135 72h10" stroke={c.alt} strokeWidth="2.5" strokeLinecap="round" />
    <path d="M122 156v42M138 156v42" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
    <path d="M96 250h68l10 40H86z" fill="none" stroke="#475569" />
    <Mirror><path d="M60 270l24-6 6 36-26 6z" fill="#3A4350" /><path d="M62 280l24-6M64 290l24-6" stroke="#CBD5E1" strokeWidth="3" /></Mirror>
  </>);
}

/* 2. Rising Warrior: agile armour, scarf, katana, spiky hair */
function Riser({ c, g }) {
  return (<>
    <g>
      <path d="M196 40l12 8-118 214-10-6z" fill="#CBD5E1" />
      <path d="M197 41l-108 200" stroke={c.main} strokeWidth="2" />
      <path d="M84 250l-22 40 12 7 22-40z" fill="#0B0E11" stroke={c.alt} />
    </g>
    <path d="M68 320l12-136 26-46h48l26 46 12 136z" fill={g} stroke={c.alt} strokeWidth="1.5" />
    <Mirror><path d="M56 186l26-42 34-8-18 46z" fill="#1F2933" stroke={c.main} strokeWidth="1.5" /><path d="M58 196l-8 70 22 8 14-80z" fill="#141A20" stroke={c.alt} strokeOpacity=".6" /></Mirror>
    <path d="M106 150l24 34 24-34v120h-48z" fill="#0B0E11" />
    <path d="M130 184v100M108 232h44" stroke={c.main} strokeWidth="2" />
    <Head fill="#3A4350" />
    <path d="M104 72L92 56l16 2-8-28 20 14 4-28 14 24 18-18-2 24 22-4-18 20 8 14-22-18-22 12z" fill="#0D1116" stroke={c.main} strokeWidth="1.2" />
    <path d="M112 74l14 3M148 74l-14 3" stroke={c.main} strokeWidth="4" strokeLinecap="round" />
    <path d="M100 108q30 22 60 0l8 22q-38 24-76 0z" fill="#065F46" />
    <path className="wf-float" d="M162 116q42 6 62-20-6 34-24 36 16 4 28-4-20 34-64 10z" fill="#10B981" />
    <polygon points="130,166 140,178 130,192 120,178" fill={c.main} />
  </>);
}

/* 3. Ascended: muscular storm fighter, open chest, beard, lightning */
function Ascended({ c, g }) {
  return (<>
    <g className="wf-spin" fill="none" stroke={c.main} opacity=".4">
      <circle cx="130" cy="120" r="102" strokeDasharray="3 10" /><circle cx="130" cy="120" r="88" strokeDasharray="40 14" />
    </g>
    <g className="wf-float" fill="none" stroke={c.alt} strokeWidth="3" strokeLinejoin="bevel">
      <Mirror><path d="M46 30L30 76l18-4-24 54M20 150l16 24-14 6 18 34" /></Mirror>
    </g>
    {/* neck, chest and abs */}
    <path d="M110 92h40l6 30 34 16-10 74-18 38v70H98v-70l-18-38-10-74 34-16z" fill="#A9714F" />
    <path d="M128 152q-18 16-44 4M132 152q18 16 44 4M130 136v114M112 184h36M114 204h32M116 224h28" fill="none" stroke="#6E432C" strokeWidth="2.5" strokeLinecap="round" />
    {/* open battle coat and huge arms */}
    <Mirror>
      <path d="M98 126L66 138l16 82 16 34-10 66H56l8-106z" fill={g} stroke={c.main} strokeWidth="1.5" />
      <path d="M74 134q-42 2-48 46l6 34 34 6 16-44z" fill="#A9714F" stroke="#6E432C" strokeWidth="2" />
      <path d="M32 208l34 8-8 62-30-4z" fill="#A9714F" stroke="#6E432C" strokeWidth="2" />
      <path d="M26 236l36 7-5 40-30-4z" fill="#17122B" stroke={c.alt} strokeWidth="2" />
      <path d="M28 279l30 4-3 24-26-3z" fill="#A9714F" />
      <path d="M22 168q14-40 66-44l4 20q-34 8-44 32z" fill="#2A1F52" stroke={c.main} strokeWidth="2.5" />
      <path d="M40 186l14 8-8 14" fill="none" stroke={c.alt} strokeWidth="2.5" />
    </Mirror>
    <path d="M96 250h68v20H96z" fill="#17122B" stroke={c.main} />
    <path d="M119 248h22v24h-22z" fill={c.alt} />
    {/* square jaw, beard, swept hair */}
    <path d="M106 52h48l2 34-12 24-14 8-14-8-12-24z" fill="#B97F5A" />
    <path d="M106 80l12 14 12-5 12 5 12-14-2 16-10 20-12 9-12-9-10-20z" fill="#1A1210" />
    <path d="M122 100h16" stroke="#B97F5A" strokeWidth="3" strokeLinecap="round" />
    <path d="M104 66l-6-30 16 8-2-26 20 16 14-24 4 22 22-10-10 22 10 6-16 20-6-18q-20 8-38 0z" fill="#171029" stroke={c.main} strokeWidth="1.5" />
    <path d="M110 66l17 6M150 66l-17 6" stroke="#140C08" strokeWidth="4" strokeLinecap="round" />
    <path d="M113 74l12 2M147 74l-12 2" stroke={c.alt} strokeWidth="3.5" strokeLinecap="round" />
  </>);
}

/* 4. Sovereign: king with crown, cape and greatsword */
function Sovereign({ c, g }) {
  return (<>
    <path className="wf-slow" d="M72 134Q20 210 8 320h244q-12-110-64-186z" fill="#5B0F1E" stroke={c.main} strokeWidth="2" />
    <Mirror><path d="M84 150Q50 220 44 320h22q4-96 30-160z" fill="#7F1D2D" /></Mirror>
    <path d="M70 320l8-130 24-52h56l24 52 8 130z" fill={g} stroke={c.main} strokeWidth="2" />
    <Head fill="#4A3B2A" />
    <path d="M106 86q4 36 24 40 20-4 24-40-10 14-24 14t-24-14z" fill="#E7E0CF" />
    <path d="M112 72h13M135 72h13" stroke={c.alt} strokeWidth="4" strokeLinecap="round" />
    <path d="M100 52l-6-38 20 18 16-30 16 30 20-18-6 38q-30-10-60 0z" fill={c.main} stroke="#92660B" strokeWidth="1.5" />
    <circle cx="130" cy="38" r="5" fill="#DC2626" /><circle cx="108" cy="43" r="3" fill="#fff" /><circle cx="152" cy="43" r="3" fill="#fff" />
    <Mirror>
      <path d="M40 190q2-54 56-58l14 34-36 36z" fill="#3D3014" stroke={c.main} strokeWidth="2.5" />
      <path d="M46 176q12-30 46-34M54 190q14-22 42-28" fill="none" stroke={c.alt} strokeWidth="1.5" />
    </Mirror>
    <path d="M94 136q36 30 72 0" fill="none" stroke={c.main} strokeWidth="5" />
    <path d="M122 190h16l-2 112-6 14-6-14z" fill="#E5E7EB" stroke={c.main} />
    <path d="M130 196v102" stroke={c.main} strokeWidth="2" />
    <path d="M94 180l36 8 36-8-4 16-32 4-32-4z" fill={c.main} />
    <rect x="125" y="150" width="10" height="34" rx="3" fill="#78350F" /><circle cx="130" cy="147" r="8" fill="#DC2626" stroke={c.main} strokeWidth="3" />
    <Mirror><path d="M104 160q14-10 24 2l-4 18-22-4z" fill="#5C4813" stroke={c.main} /></Mirror>
  </>);
}

/* 5. Titan: huge armour, horned helmet, war hammer, embers */
function Titan({ c, g }) {
  return (<>
    <g transform="rotate(16 200 170)">
      <rect x="195" y="60" width="11" height="270" rx="4" fill="#3F2A1D" />
      <path d="M168 34h66l10 14v34l-10 14h-66l-10-14V48z" fill="#2A2F36" stroke={c.main} strokeWidth="2.5" />
      <path d="M186 50l16 14-16 16M216 50l-12 14 12 16" fill="none" stroke={c.alt} strokeWidth="3" />
    </g>
    <path d="M40 320l6-130 40-50h88l40 50 6 130z" fill={g} stroke={c.main} strokeWidth="2.5" />
    <Mirror>
      <path d="M6 214l8-66 44-30 52 16-10 56-52 34z" fill="#23272E" stroke={c.main} strokeWidth="2.5" />
      <path d="M18 150L2 100l30 36zM44 130L40 76l22 48zM74 126l10-38 8 44z" fill="#4B5563" stroke={c.main} />
      <path d="M20 190l44-24 30 4" fill="none" stroke={c.alt} strokeWidth="3" />
      <path d="M10 232l48-6 6 76-20 18-36-16z" fill="#1C2026" stroke={c.main} />
    </Mirror>
    <path d="M100 56q4-30 30-32 26 2 30 32l-4 50-26 20-26-20z" fill="#2A2F36" stroke={c.main} strokeWidth="2" />
    <Mirror><path d="M103 60Q64 58 56 6q22 30 54 28z" fill="#D6C7B0" stroke={c.main} /></Mirror>
    <path d="M108 68l19 8v6l-19-5zM152 68l-19 8v6l19-5z" fill={c.alt} />
    <path d="M130 84v34M118 96v14M142 96v14" stroke="#07090B" strokeWidth="4" />
    <path d="M84 158l46 20 46-20-10 74-36 26-36-26z" fill="#171A1F" stroke={c.alt} strokeWidth="1.5" />
    <circle className="wf-float" cx="130" cy="204" r="15" fill={c.main} /><circle cx="130" cy="204" r="6" fill="#FFF1D6" />
    <path d="M130 178v10M108 204h8M144 204h8M130 222v34M96 270h68M92 290h76" stroke={c.main} strokeWidth="2" />
  </>);
}

/* 6. Legend: the original warrior, kept as the final reward */
function Legend({ c, uid }) {
  return (<>
    <g className="wf-spin" fill="none">
      <circle cx="130" cy="120" r="112" stroke={c.main} strokeWidth=".8" strokeDasharray="6 8" />
      <circle cx="130" cy="120" r="94" stroke="#D4AF37" strokeWidth=".8" strokeDasharray="2 12" />
    </g>
            <defs>
              <linearGradient id={`jacketGrad${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#222A33"/>
                <stop offset="50%" stopColor="#14181E"/>
                <stop offset="100%" stopColor="#0B0E11"/>
              </linearGradient>
              <linearGradient id={`rimGlow${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={c.main} stopOpacity="0.95"/>
                <stop offset="100%" stopColor={c.main} stopOpacity="0.05"/>
              </linearGradient>
              <linearGradient id={`skinShade${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2E3640"/>
                <stop offset="65%" stopColor="#1B2128"/>
                <stop offset="100%" stopColor="#101317"/>
              </linearGradient>
              <linearGradient id={`visorGrad${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={c.main} stopOpacity="0.2"/>
                <stop offset="50%" stopColor={c.main} stopOpacity="0.95"/>
                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.4"/>
              </linearGradient>
            </defs>

            {/* Broad Cyber-Athletic Shoulders & Jacket */}
            <path d="M35 320 L52 175 C56 148 82 128 110 122 L130 135 L150 122 C178 128 204 148 208 175 L225 320 Z"
                  fill={`url(#jacketGrad${uid})`} stroke={`url(#rimGlow${uid})`} strokeWidth="2"/>

            {/* Armored Shoulder Plates */}
            <path d="M52 175 C64 150 86 138 104 134 L94 176 L54 196 Z" fill="#1C232B" stroke={c.main} strokeOpacity="0.45" strokeWidth="1.2"/>
            <path d="M208 175 C196 150 174 138 156 134 L166 176 L206 196 Z" fill="#1C232B" stroke={c.main} strokeOpacity="0.45" strokeWidth="1.2"/>

            {/* Inner Tactical Compression Shirt */}
            <path d="M104 128 L130 170 L156 128 L156 260 L104 260 Z" fill="#0E1115"/>
            <path d="M130 170 L130 275" stroke={c.main} strokeWidth="1.8" strokeOpacity="0.7"/>
            <path d="M114 205 L146 205" stroke={c.main} strokeWidth="1" strokeOpacity="0.4"/>
            <path d="M118 228 L142 228" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.4"/>

            {/* High Holographic Collar */}
            <path d="M88 128 L104 102 L130 122 L156 102 L172 128 L156 144 L130 132 L104 144 Z"
                  fill="#181F26" stroke={c.main} strokeWidth="1.8" strokeOpacity="0.85"/>

            {/* Neck */}
            <path d="M115 95 L145 95 L149 124 L130 130 L111 124 Z" fill={`url(#skinShade${uid})`}/>

            {/* Sculpted Head Silhouette */}
            <path d="M102 68 C102 42 114 30 130 30 C146 30 158 42 158 68 C158 90 144 106 130 108 C116 106 102 90 102 68 Z"
                  fill={`url(#skinShade${uid})`} stroke={`url(#rimGlow${uid})`} strokeWidth="1.5"/>

            {/* Anime-Realism Layered Hair */}
            <path d="M98 62 C98 34 114 18 134 18 C152 18 164 32 162 56 C158 44 148 38 138 39 C125 40 112 46 102 64 Z"
                  fill="#11151A" stroke={c.main} strokeOpacity="0.35" strokeWidth="1"/>
            <path d="M102 52 L88 46 L100 36 L112 24 L126 16 L142 19 L154 14 L158 28 L170 36 L160 52"
                  fill="#141920" stroke={c.main} strokeOpacity="0.5" strokeWidth="1"/>

            {/* Glowing Cyber-Tactical Visor / Eyes Accent */}
            <rect x="109" y="64" width="42" height="5" rx="2.5" fill={`url(#visorGrad${uid})`}/>
            <rect x="114" y="65.5" width="12" height="2" rx="1" fill="#FFFFFF" opacity="0.85"/>
            <rect x="134" y="65.5" width="12" height="2" rx="1" fill="#FFFFFF" opacity="0.85"/>

            {/* Chest Evolution Core Crest */}
            <polygon points="130,152 138,162 130,174 122,162" fill={c.main} opacity="0.9"/>
            <polygon points="130,156 134,162 130,168 126,162" fill="#0B0E11"/>
  </>);
}

const ART = [Novice, Riser, Ascended, Sovereign, Titan, Legend];
const ARMOUR = ['#303945', '#1B242C', '#2A1F52', '#4A3910', '#31343B', '#FFFFFF'];
const ARMOUR_END = ['#151A21', '#0B1014', '#0D0A1C', '#160F04', '#0D0E11', '#9FD4F5'];

export default function Warrior({ state, compact = true, previewLevel, bare = false }) {
  const uid = useId().replace(/:/g, '');
  const level = previewLevel ?? levelOf(state);
  const index = Math.min(ART.length - 1, Math.max(0, TIERS.filter((t) => level >= t.minLevel).length - 1));
  const tier = TIERS[index];
  const c = FORMS[index];
  const Art = ART[index];
  const preview = previewLevel != null;

  return (
    <div className={`relative w-full ${compact ? 'h-60' : 'h-96'} rounded-2xl overflow-hidden flex items-end justify-center`}
      style={{ background: `radial-gradient(circle at 50% 40%, ${c.main}40 0%, #12171D 52%, #07090C 100%)` }}>
      <style>{CSS}</style>
      {Array.from({ length: index * 4 }, (_, i) => (
        <span key={i} className="wf-rise absolute rounded-full" style={{ left: `${(i * 37) % 96 + 2}%`, bottom: `${(i * 23) % 50}%`, width: 3, height: 3, background: c.main, animationDelay: `${(i % 8) * 0.5}s` }} />
      ))}
      <svg viewBox="0 0 260 320" className="relative h-[94%] w-full" role="img" aria-label={`${tier.name} character`}>
        <defs>
          <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ARMOUR[index]} /><stop offset="1" stopColor={ARMOUR_END[index]} />
          </linearGradient>
        </defs>
        <Art c={c} uid={uid} g={`url(#${uid})`} />
      </svg>
      {!bare && (<>
      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 text-[10px] font-display tracking-[0.18em] uppercase" style={{ color: c.main }}>
        Tier {tier.tier} · {tier.name}
      </div>
      <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
        {!preview && typeof state.streak === 'number' && <div className="float-right font-display text-sm font-bold text-gold">{state.streak}d streak</div>}
        <div className="font-display text-lg font-bold tracking-wider text-white leading-tight">LEVEL {level}{preview ? '' : ` · ${tier.name}`}</div>
        <div className="text-[11px] font-display tracking-[0.2em] uppercase" style={{ color: c.main }}>{preview ? 'Preview' : state.activeTitle}</div>
      </div>
      </>)}
    </div>
  );
}