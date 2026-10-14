import React, { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Package, Smartphone, ArrowRight, Info } from 'lucide-react';
import TapProductCard from '@/components/tap/TapProductCard';
import TapShippingForm from '@/components/tap/TapShippingForm';
import { TAP_PRODUCTS, TAP_PRODUCT_IDS, SHIPPING_NOTE } from '@/lib/tapProducts';

// "Get your tap" — the physical tap lineup. The member's phone already works as a
// digital tap; this is the hardware version of the same permanent /t/ link.
// Prices and the free-with-Premium perk are decided by the server, and nothing
// here promises stock: the only promise is the shipping window.
export default function GetYourTapPanel({ user, profile, entitlement, onUpgrade, onOpenTab }) {
  const { toast } = useToast();
  const [orders, setOrders] = useState(null);
  const [formFor, setFormFor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(null);

  const load = useCallback(async () => {
    if (!user?.id) return;
    try {
      const page = await base44.entities.CardOrder.filter(
        { user_id: user.id, product: { $in: TAP_PRODUCT_IDS } },
        { sort: '-created_date', limit: 50 },
      );
      setOrders(page.items || []);
    } catch {
      setOrders([]);
      toast({ title: 'Could not load your tap orders', variant: 'destructive' });
    }
  }, [user?.id, toast]);

  useEffect(() => { load(); }, [load]);

  const invoke = async (name, payload) => {
    try {
      const res = await base44.functions.invoke(name, payload);
      return { ok: !res?.data?.error, data: res?.data || {} };
    } catch (err) {
      const data = err?.response?.data || {};
      return { ok: false, data, message: data.error || err?.message || 'Something went wrong' };
    }
  };

  const submitOrder = async (shipping) => {
    setBusy(true);
    setError('');
    const res = await invoke('orderTapProduct', {
      product: formFor.id,
      shipping,
      origin: window.location.origin,
    });
    setBusy(false);
    if (!res.ok) { setError(res.message); return; }
    if (res.data.url) { window.location.href = res.data.url; return; }
    setPlaced({ product: formFor, order_number: res.data.order_number, free: !!res.data.free });
    setFormFor(null);
    load();
  };

  const premium = !!entitlement?.premium;
  const claimedFor = (productId) => (orders || []).find((o) => o.product === productId && o.included_benefit);

  if (orders === null) {
    return <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;
  }

  return (
    <div className="space-y-5">
      <header className="rounded-2xl border border-white/10 bg-gradient-to-r from-fuchsia-500/15 to-pink-500/5 p-5">
        <h1 className="flex items-center gap-2 text-xl font-bold"><Package className="h-5 w-5 text-fuchsia-400" /> Get your tap</h1>
        <p className="mt-1 text-sm text-white/60">
          The same permanent link you already have, in hardware. One tap on your card or sticker opens your BaddieLink — nobody needs an app.
        </p>
        <p className="mt-2 text-xs text-white/45">
          {SHIPPING_NOTE} No shipping charge at launch. {premium ? 'As a Premium member, your first card and first sticker are free.' : 'Premium members get their first card and first sticker free.'}
        </p>
        <button onClick={() => onOpenTab?.('mytap')} className="mt-3 inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
          <Smartphone className="h-3.5 w-3.5" /> Prefer no hardware? Use My Tap on your phone <ArrowRight className="h-3 w-3" />
        </button>
      </header>

      {placed && (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
          <p className="font-semibold text-emerald-100">Order placed{placed.free ? ' — free with your Premium membership' : ''}</p>
          <p className="mt-1 text-sm text-emerald-100/80">
            {placed.product.label} · order {placed.order_number}. {SHIPPING_NOTE} We will assign its tap ID when it is packed, so it arrives already live.
          </p>
        </div>
      )}

      {formFor && (
        <TapShippingForm
          product={formFor}
          busy={busy}
          error={error}
          submitLabel={formFor.freeWithPremium && premium ? 'Place my free order' : `Continue to payment — ${formFor.priceLabel}`}
          onSubmit={submitOrder}
          showPaymentNote={!(formFor.freeWithPremium && premium)}
        />
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {TAP_PRODUCTS.map((product) => (
          <TapProductCard
            key={product.id}
            product={product}
            premium={premium}
            claimedOrder={claimedFor(product.id)}
            busy={busy && formFor?.id === product.id}
            onUpgrade={onUpgrade}
            designToolLink={product.id === 'custom_card' ? '/order' : undefined}
            onOrder={(p) => {
              setPlaced(null);
              setError('');
              setFormFor(p);
            }}
          />
        ))}
      </div>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Info className="h-4 w-4 text-fuchsia-400" /> How ordering works</h2>
        <ul className="mt-2 space-y-1.5 text-sm text-white/55">
          <li>• Your tap ID (BL… format) is assigned when your order is packed, and the product arrives pointing at your live link.</li>
          <li>• Shipping is included. US addresses only for now, {SHIPPING_NOTE.toLowerCase()}</li>
          <li>• Paid orders use test-mode checkout while setup finishes — no real card is charged yet.</li>
          <li>• Already have hardware? <button onClick={() => onOpenTab?.('card')} className="text-fuchsia-300 hover:underline">Connect your card</button> instead — you do not need to buy anything.</li>
        </ul>
      </section>

      {(!orders || orders.length === 0) ? null : (
        <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <h2 className="font-semibold">Your tap product orders</h2>
          <div className="mt-3 space-y-2">
            {orders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/20 p-3 text-sm">
                <span className="min-w-0">
                  <span className="font-medium">{TAP_PRODUCTS.find((p) => p.id === o.product)?.label || o.product}</span>
                  <span className="text-white/40"> · {o.order_number}</span>
                </span>
                <span className="text-xs text-white/50">
                  {o.card_code ? <span className="font-mono text-fuchsia-300">{o.card_code}</span> : 'Tap ID assigned at packing'}
                  {' · '}
                  {o.payment_status === 'paid' ? (o.amount ? `$${o.amount.toFixed(2)} paid` : 'Free with Premium') : o.payment_status}
                  {o.status === 'shipped' ? ' · shipped' : o.status === 'production' ? ' · packed' : ''}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}