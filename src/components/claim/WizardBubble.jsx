import React from 'react';

// One bubble in the claim chat. `from` is 'nudge' (the app asking) or 'me'.
export default function WizardBubble({ from = 'nudge', children }) {
  const mine = from === 'me';
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          mine ? 'bg-fuchsia-500/20 border border-fuchsia-400/30 text-white' : 'bg-white/5 border border-white/10 text-white/80'
        }`}
      >
        {children}
      </div>
    </div>
  );
}