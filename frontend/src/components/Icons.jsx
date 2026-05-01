import React from 'react';

/* ─── Icons (inlined SVGs to avoid extra deps) ─── */
const Ico = ({ d, size = 16, stroke = 'currentColor', fill = 'none', strokeWidth = 1.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

export const IcoBolt    = (p) => <Ico {...p} d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />;
export const IcoDash    = (p) => <Ico {...p} d={['M3 12h18','M3 6h18','M3 18h18']} />;
export const IcoTV      = (p) => <Ico {...p} d={['M21 4H3a2 2 0 00-2 2v12a2 2 0 002 2h18a2 2 0 002-2V6a2 2 0 00-2-2z','M8 22h8','M12 18v4']} />;
export const IcoTrophy  = (p) => <Ico {...p} d={['M6 9H4.5a2.5 2.5 0 010-5H6','M18 9h1.5a2.5 2.5 0 000-5H18','M4 22h16','M10 22v-4','M14 22v-4','M12 18a6 6 0 000-12M12 18a6 6 0 010-12']} />;
export const IcoMsg     = (p) => <Ico {...p} d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />;
export const IcoSend    = (p) => <Ico {...p} d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" />;
export const IcoTrash   = (p) => <Ico {...p} d={['M3 6h18','M8 6V4h8v2','M19 6l-1 14H6L5 6']} />;
export const IcoRefresh = (p) => <Ico {...p} d={['M1 4v6h6','M3.51 15a9 9 0 102.13-9.36L1 10']} />;
export const IcoKey     = (p) => <Ico {...p} d={['M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4']} />;
export const IcoCircle  = (p) => <Ico {...p} d="M12 12m-10 0a10 10 0 100 .001A10 10 0 0012 12" fill="currentColor" stroke="none" />;
export const IcoWifi    = (p) => <Ico {...p} d={['M5 12.55a11 11 0 0114.08 0','M1.42 9a16 16 0 0121.16 0','M8.53 16.11a6 6 0 016.95 0','M12 20h.01']} />;
export const IcoClock   = (p) => <Ico {...p} d={['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M12 6v6l4 2']} />;
