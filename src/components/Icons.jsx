const ATTR = {
  STRENGTH: <><path d="M6.5 6.5L17.5 17.5"/><path d="M4 9l5-5"/><path d="M15 20l5-5"/><path d="M2 12l2-2"/><path d="M20 12l2-2"/></>,
  STAMINA: <><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></>,
  INTELLIGENCE: <><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></>,
  DISCIPLINE: <><path d="M12 2l7 4v6c0 5-3.5 9.5-7 10-3.5-.5-7-5-7-10V6l7-4z"/></>,
  FOCUS: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21"/></>,
  WISDOM: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></>,
};

const NAV = {
  home: <><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/></>,
  missions: <><path d="M9 11l3 3L22 4"/>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></>,
  character: <><path d="M12 2l7 4v6c0 5-3.5 9.5-7 10-3.5-.5-7-5-7-10V6l7-4z"/>
          <circle cx="12" cy="10" r="2.2"/></>,
  stats: <><polygon points="12 2 20 6.5 20 17.5 12 22 4 17.5 4 6.5 12 2"/>
          <line x1="12" y1="22" x2="12" y2="12"/>
          <line x1="12" y1="12" x2="20" y2="6.5"/>
          <line x1="12" y1="12" x2="4" y2="6.5"/></>,
  profile: <><circle cx="12" cy="8" r="4"/>
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></>,
};

function Svg({ className, width = 2, children }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

export const AttrIcon = ({ attr, className = 'w-4 h-4' }) => <Svg className={className}>{ATTR[attr] || ATTR.STRENGTH}</Svg>;
export const NavIcon = ({ tab }) => <Svg className="w-5 h-5" width={1.8}>{NAV[tab]}</Svg>;
