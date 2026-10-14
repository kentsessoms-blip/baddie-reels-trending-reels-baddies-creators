import React from 'react';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';

// The locked upsell card every AI feature shows to a free account, pointing at
// Billing (handled by the parent's onUpgrade).
export default function AiUpgradeCard({ title, description, bullets = [], onUpgrade, footnote }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/10">
        <Lock className="h-5 w-5 text-fuchsia-300" />
      </div>
      <h2 className="mt-3 text-lg font-bold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-white/60">{description}</p>
      {bullets.length > 0 && (
        <ul className="mx-auto mt-4 max-w-sm space-y-1.5 text-left text-sm text-white/55">
          {bullets.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fuchsia-400" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}
      {onUpgrade && (
        <Button onClick={onUpgrade} className="mt-5 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
          Unlock with Premium
        </Button>
      )}
      {footnote && <p className="mt-3 text-xs text-white/40">{footnote}</p>}
    </section>
  );
}