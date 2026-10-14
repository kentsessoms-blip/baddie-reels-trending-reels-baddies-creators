import React from 'react';
import { Button } from '@/components/ui/button';
import { CreditCard, Crown, ArrowRight } from 'lucide-react';
import { SHIPPING_NOTE } from '@/lib/tapProducts';

// Compact upsell on the My Tap screen: the phone already taps, this is the piece
// of hardware version. Deliberately small — My Tap stays the hero.
export default function MyTapCardUpsell({ premium, onOpen }) {
  return (
    <section className="rounded-2xl border border-fuchsia-500/25 bg-gradient-to-br from-fuchsia-600/15 to-pink-700/5 p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-fuchsia-500/20">
          {premium ? <Crown className="h-4 w-4 text-fuchsia-200" /> : <CreditCard className="h-4 w-4 text-fuchsia-200" />}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold">Get your own physical card</h2>
          <p className="mt-1 text-sm text-white/60">
            The same tap, in your hand or on the back of your phone. {premium
              ? 'Your first card and first sticker are free with Premium.'
              : 'Premium members get their first card and first sticker free — otherwise $12.99 and $7.99.'}
          </p>
          <p className="mt-1 text-xs text-white/40">{SHIPPING_NOTE} No shipping charge at launch.</p>
          <Button onClick={onOpen} className="mt-3 min-h-[44px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            See the tap lineup <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}