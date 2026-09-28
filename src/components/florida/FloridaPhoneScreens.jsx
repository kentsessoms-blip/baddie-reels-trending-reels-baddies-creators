import React from 'react';

const screens = [
  'matrix(.81 .09 -.117 .861 416 215)',
  'matrix(.62 .12 -.178 .717 631 271)',
  'matrix(.67 -.13 .206 .85 1350 303)',
];

export default function FloridaPhoneScreens() {
  return <svg aria-hidden="true" viewBox="0 0 1536 1024" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
    <defs>
      <linearGradient id="florida-phone-screen" x2="1" y2="1"><stop stopColor="#210918" /><stop offset="1" stopColor="#050307" /></linearGradient>
    </defs>
    {screens.map((transform, index) => <g key={index} transform={transform}>
      <rect width="100" height="180" rx="9" fill="url(#florida-phone-screen)" />
      <text x="50" y="19" fill="#ff4cac" textAnchor="middle" fontFamily="Arial, sans-serif" fontStyle="italic" fontWeight="bold" fontSize="12">BaddieLink</text>
      <circle cx="50" cy="40" r="14" fill="#9f2a69" stroke="#ff4cac" strokeWidth="1.5" />
      <text x="50" y="44" fill="white" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="10">B</text>
      <text x="50" y="62" fill="white" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="9">@baddie</text>
      {['Instagram', 'TikTok', 'YouTube', 'Booking', 'Contact'].map((label, i) => <g key={label} transform={`translate(7 ${69 + i * 21})`}>
        <rect width="86" height="18" rx="8" fill="#140611" stroke="#ef3a9e" strokeWidth="1.5" />
        <circle cx="12" cy="9" r="5" fill="#ef3a9e" />
        <text x="24" y="12" fill="white" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="10">{label}</text>
        <text x="78" y="12" fill="#ef3a9e" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="12">›</text>
      </g>)}
    </g>)}
  </svg>;
}