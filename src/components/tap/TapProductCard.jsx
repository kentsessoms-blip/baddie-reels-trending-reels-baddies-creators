import React from 'react';
import { Button } from '@/components/ui/button';
import { CreditCard, Circle, Sparkles, Crown, Check, ArrowRight, Loader2 } from 'lucide-react';

const ICONS = { card: CreditCard, sticker: Circle, custom: Sparkles };

// One product in the "Get your tap" lineup. What the member sees depends on the
// server's verdict on their plan, and the free state always names the order that
// claimed it so there is no doubt whether it was used.
export default function TapProductCard({ product, premium, claimedOrder, onOrder, onUpgrade, busy, designToolLink }) {
  const Icon = ICONS[product.icon] || CreditCard;
  const claimed = !!claimedOrder;
  const freeForThem = product.freeWithPremium && premium;

  return (
    <article className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-fuchsia-500/15">
            <Icon className="h-4 w-4 text-fuchsia-300" />
          </span>
          <div>
            <h3 className="font-semibold leading-tight">{product.label}</h3>
            <p className="text-[11px] text-white/45">{product.tagline}</p>
          </div>
        </div>
        {claimed ? (
          <span className="flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            <Check className="h-3 w-3" /> Claimed
          </span>
        ) : freeForThem ? (
          <span className="flex shrink-0 items-center gap-1 rounded-full border border-fuchsia-400/50 bg-fuchsia-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200">
            <Crown className="h-3 w-3" /> Free with Premium
          </span>
        ) : (
          <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-sm font-bold">{product.priceLabel}</span>
        )}
      </div>

      <p className="mt-3 text-sm text-white/60">{product.designNote}</p>
      <ul className="mt-3 space-y-1.5 text-xs text-white/50">
        {product.perks.map((perk) => (
          <li key={perk} className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-fuchsia-400" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex-1" />

      {claimed ? (
        <div className="space-y-1">
          <p className="text-sm text-emerald-200/90">Free {product.label.toLowerCase()} claimed — order {claimedOrder.order_number}.</p>
          <p className="text-xs text-white/45">
            {claimedOrder.card_code
              ? `Live tap ID ${claimedOrder.card_code} · ships in 1-2 weeks.`
              : 'Your tap ID is assigned when we pack it. Ships in 1-2 weeks.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <Button onClick={() => onOrder(product)} disabled={busy} className="min-h-[46px] w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {freeForThem ? 'Claim my free one' : `Buy — ${product.priceLabel}`}
          </Button>

          {!premium && product.freeWithPremium && (
            <div className="rounded-xl border border-white/10 bg-black/20 p-3">
              <p className="text-xs text-white/60">Included with Premium — $10/mo. Your first one is free.</p>
              {onUpgrade && (
                <Button onClick={onUpgrade} variant="outline" className="mt-2 min-h-[40px] w-full rounded-xl border-fuchsia-400/40 bg-transparent text-fuchsia-200 hover:bg-fuchsia-500/10">
                  Get Premium <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          )}

          {designToolLink && (
            <a href={designToolLink} className="inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
              Design it in the card designer <ArrowRight className="h-3 w-3" />
            </a>
          )}

          {!premium && <p className="text-[11px] text-white/35">Checkout is in test mode while we finish setup — no real card is charged yet.</p>}
        </div>
      )}
    </article>
  );
}