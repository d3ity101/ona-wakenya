// ============================================================
// PRO ICONS — colourful multi-fill SVGs
// Ported from js/icons.js — same SVG strings, same names.
// Usage: <ProIcon name="vote" size={20} />
// ============================================================

const ICONS = {
  /* Votes / Polls */
  vote: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="8" width="20" height="14" rx="3" fill="#3b82f6"/><path d="M7 8V5a2 2 0 012-2h6a2 2 0 012 2v3" stroke="#1e40af" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M9 15l2 2 4-4" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  poll: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="12" width="4" height="9" rx="1" fill="#10b981"/><rect x="10" y="6" width="4" height="15" rx="1" fill="#3b82f6"/><rect x="17" y="3" width="4" height="18" rx="1" fill="#f59e0b"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><polyline points="3,17 8,11 13,14 21,5" stroke="#3b82f6" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="21" cy="5" r="2.5" fill="#f59e0b"/><circle cx="8" cy="11" r="2" fill="#10b981"/></svg>`,

  /* Users / Candidates */
  candidate: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="5" fill="#f59e0b"/><path d="M3 22c0-4.5 4-8 9-8s9 3.5 9 8" fill="#3b82f6"/><circle cx="16" cy="5" r="2" fill="#fff" opacity=".6"/></svg>`,
  users: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="9" cy="8" r="4" fill="#3b82f6"/><circle cx="17" cy="9" r="3" fill="#10b981"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6" fill="#3b82f6" opacity=".85"/><path d="M15 20c0-2.5 1.5-4.5 4-4.5s4 2 4 4.5" fill="#10b981" opacity=".85"/></svg>`,

  /* Alerts / Security */
  alert: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L1.5 21h21L12 2z" fill="#f59e0b"/><path d="M11 9h2v6h-2z" fill="#1e293b"/><circle cx="12" cy="18" r="1.2" fill="#1e293b"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l9 4v7c0 5-4 9-9 10-5-1-9-5-9-10V6l9-4z" fill="#10b981"/><path d="M8.5 12.5l2.5 2.5 5-5" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  police: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l2.5 6h6.5l-5 4.5 2 6.5-6-4-6 4 2-6.5-5-4.5h6.5z" fill="#3b82f6"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>`,

  /* Rallies / Calendar */
  rally: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="16" rx="2" fill="#8b5cf6"/><rect x="3" y="5" width="18" height="4" rx="2" fill="#5b21b6"/><path d="M8 2v4M16 2v4" stroke="#5b21b6" stroke-width="2.5" stroke-linecap="round"/><path d="M9 15l2 2 4-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="16" rx="2" fill="#3b82f6"/><rect x="3" y="5" width="18" height="4" rx="2" fill="#1e40af"/><path d="M8 2v4M16 2v4" stroke="#1e40af" stroke-width="2.5" stroke-linecap="round"/></svg>`,

  /* Actions */
  approve: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#10b981"/><path d="M7 12.5l3.5 3.5L17.5 9" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  reject: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#dc2626"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  verify: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l2.5 2.5L18 4l1.5 3.5L23 9l-1 3.5L23 16l-3.5 1.5L18 21l-3.5-.5L12 23l-2.5-2.5L6 21l-1.5-3.5L1 16l1-3.5L1 9l3.5-1.5L6 4l3.5.5L12 2z" fill="#3b82f6"/><path d="M8 12.5l3 3 5-6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  flag: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M5 3v18" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><path d="M5 4h12l-2 4 2 4H5V4z" fill="#f59e0b"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M14 2l8 8L8 24H0v-8L14 2z" fill="#3b82f6"/><path d="M14 2l8 8" stroke="#1e40af" stroke-width="2"/><path d="M0 24l4-4" stroke="#1e40af" stroke-width="2"/></svg>`,
  delete: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="#dc2626" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M5 6l1 16a2 2 0 002 2h8a2 2 0 002-2l1-16" fill="#dc2626"/><path d="M10 11v6M14 11v6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
  share: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="6" cy="12" r="3" fill="#3b82f6"/><circle cx="18" cy="6" r="3" fill="#10b981"/><circle cx="18" cy="18" r="3" fill="#f59e0b"/><path d="M8.5 10.5L15.5 7.5M8.5 13.5l7 3" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>`,
  submit: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#3b82f6"/><path d="M8 12h8M12 8l4 4-4 4" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  download: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 3v12" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round"/><path d="M7 10l5 5 5-5" stroke="#3b82f6" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 20h16" stroke="#10b981" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  compare: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="6" width="8" height="12" rx="1.5" fill="#3b82f6"/><rect x="14" y="6" width="8" height="12" rx="1.5" fill="#f59e0b"/><path d="M10 12h4" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>`,

  /* Nav */
  home: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M3 11l9-8 9 8v10a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1V11z" fill="#3b82f6"/></svg>`,
  reels: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="16" rx="3" fill="#dc2626"/><path d="M10 9l5 3-5 3V9z" fill="#fff"/></svg>`,
  community: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="9" cy="8" r="3.5" fill="#10b981"/><circle cx="17" cy="9" r="2.5" fill="#3b82f6"/><path d="M2 20c0-3 3-5.5 7-5.5s7 2.5 7 5.5" fill="#10b981" opacity=".85"/><path d="M15 20c0-2 1.5-3.5 3.5-3.5S22 18 22 20" fill="#3b82f6" opacity=".85"/></svg>`,
  profile: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="8" r="4.5" fill="#f59e0b"/><path d="M3 22c0-4 4-7 9-7s9 3 9 7" fill="#3b82f6"/></svg>`,

  /* Status */
  online: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#10b981"/><circle cx="12" cy="12" r="4" fill="#fff"/></svg>`,
  offline: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#dc2626"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>`,
};

export function ProIcon({ name, size = 20, className = '', style = {}, ...rest }) {
  const svg = ICONS[name];
  if (!svg) return null;
  return (
    <span
      className={`pro-icon ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
        verticalAlign: '-4px',
        ...style,
      }}
      {...rest}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export const ICON_NAMES = Object.keys(ICONS);
export default ICONS;