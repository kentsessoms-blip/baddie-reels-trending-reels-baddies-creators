import React from 'react';
import { Gauge, AlertTriangle, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatMeterReset } from '@/lib/aiClient';

// The monthly AI action meter: quiet while there is room, a warning from the
// configured threshold (80% by default) and a hard stop with an upgrade prompt
// at 100%. Limits come from the server, never from a constant in the UI.
export default function AiUsageMeter({ meter, onUpgrade }) {
  if (!meter) return null;
  const freeBlocked = meter.limit <= 0;
  const blocked = meter.state === 'blocked' || freeBlocked;
  const warning = meter.state === 'warning';
  const pct = Math.max(0, Math.min(100, Number(meter.percent) || 0));

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3" aria-label="AI usage this month">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-semibold">
          <Gauge className="w-4 h-4 text-fuchsia-400" /> AI actions this month
        </h2>
        <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70">
          {meter.plan_label}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`h-full rounded-full transition-all ${blocked ? 'bg-rose-500' : warning ? 'bg-amber-400' : 'bg-gradient-to-r from-fuchsia-500 to-pink-500'}`}
          style={{ width: `${freeBlocked ? 100 : pct}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        {freeBlocked ? (
          <span className="text-white/60">AI actions are a Premium feature — free accounts have none.</span>
        ) : (
          <span className="text-white/70">
            <span className="font-semibold text-white">{meter.used}</span> of {meter.limit} used
            <span className="text-white/40"> · {meter.remaining} left</span>
          </span>
        )}
        <span className="text-xs text-white/40">Resets {formatMeterReset(meter.resets_at)}</span>
      </div>

      {blocked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3">
          <p className="flex items-start gap-2 text-sm text-rose-100">
            <Lock className="w-4 h-4 mt-0.5 shrink-0" />
            {freeBlocked
              ? 'Unlock Baddie AI to design your profile, write content and answer your visitors.'
              : 'You have used every AI action this month. Everything resets on the date above.'}
          </p>
          {onUpgrade && (
            <Button onClick={onUpgrade} className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
              {freeBlocked ? 'Unlock with Premium' : 'Upgrade'}
            </Button>
          )}
        </div>
      )}

      {!blocked && warning && (
        <p className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-sm text-amber-100">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          You are at {pct}% of this month's AI actions. At 100% the suite pauses until it resets.
        </p>
      )}
    </section>
  );
}