import React from "react";

// Original "Baddie Girl" illustrated silhouette — stylized vector art with no
// celebrity likeness or copied character. Rendered in the template palette.
// Shown on the card front alongside Baddie branding.
export default function BaddieGirlArt({ accent, text, className = "", style }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {/* Hair (big stylized afro/pixie silhouette) */}
      <path
        d="M50 8c-20 0-31 14-31 33 0 9 3 16 8 21-2-6-3-12-1-18 2-7 7-11 14-13-3 4-4 9-3 13 6-9 16-12 25-12 5 0 10 1 14 3-2-3-2-7 0-10 5 4 8 10 9 17 1 6 0 12-2 18 5-5 9-13 9-22 0-19-12-30-42-30z"
        fill={accent}
        opacity="0.95"
      />
      {/* Face */}
      <ellipse cx="50" cy="52" rx="17" ry="20" fill={text} opacity="0.92" />
      {/* Sunglasses */}
      <rect x="33" y="46" width="34" height="9" rx="4.5" fill={accent} />
      <rect x="33" y="46" width="13" height="9" rx="3" fill="#0b0b12" opacity="0.85" />
      <rect x="54" y="46" width="13" height="9" rx="3" fill="#0b0b12" opacity="0.85" />
      <line x1="46" y1="50.5" x2="54" y2="50.5" stroke={accent} strokeWidth="1.6" />
      {/* Lips */}
      <path d="M44 64c2 2 10 2 12 0-2 3-10 3-12 0z" fill={accent} opacity="0.9" />
      {/* Hoop earring */}
      <circle cx="34" cy="60" r="3.4" fill="none" stroke={accent} strokeWidth="1.8" />
      <circle cx="66" cy="60" r="3.4" fill="none" stroke={accent} strokeWidth="1.8" />
      {/* Neck/shoulders hint */}
      <path d="M40 74c4 6 16 6 20 0 6 4 12 10 14 18H26c2-8 8-14 14-18z" fill={text} opacity="0.85" />
    </svg>
  );
}