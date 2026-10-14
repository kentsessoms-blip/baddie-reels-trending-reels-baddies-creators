import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, MapPin } from 'lucide-react';
import { SHIPPING_NOTE } from '@/lib/tapProducts';

// Shipping details for a tap product order. US addresses only at launch, which
// matches the existing card checkout — so the country is shown, not chosen.
const EMPTY = { name: '', phone: '', addressLine1: '', addressLine2: '', city: '', postcode: '' };

export default function TapShippingForm({ product, submitLabel, onSubmit, busy, error, showPaymentNote }) {
  const [form, setForm] = useState(EMPTY);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const ready = form.name.trim() && form.phone.trim().length >= 7 && form.addressLine1.trim() && form.city.trim() && form.postcode.trim().length >= 3;

  const submit = (event) => {
    event.preventDefault();
    if (!ready || busy) return;
    onSubmit({ ...form, countryCode: 'US' });
  };

  const field = (id, label, key, props = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs text-white/60">{label}</Label>
      <Input
        id={id}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        className="border-white/15 bg-white/5 text-white"
        {...props}
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-fuchsia-500/25 bg-white/5 p-4">
      <div>
        <h3 className="flex items-center gap-2 font-semibold"><MapPin className="w-4 h-4 text-fuchsia-400" /> Where should we send your {product.label}?</h3>
        <p className="mt-1 text-xs text-white/50">{SHIPPING_NOTE} US addresses only for now. Your tap ID is assigned when your order is packed, so the product arrives already live.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {field('tap-ship-name', 'Full name', 'name', { placeholder: 'Jasmine Carter', autoComplete: 'name', required: true })}
        {field('tap-ship-phone', 'Phone', 'phone', { placeholder: '(555) 123-4567', type: 'tel', autoComplete: 'tel', required: true })}
        {field('tap-ship-line1', 'Street address', 'addressLine1', { placeholder: '123 Peachtree St', autoComplete: 'address-line1', required: true })}
        {field('tap-ship-line2', 'Apt / suite (optional)', 'addressLine2', { placeholder: 'Apt 4B', autoComplete: 'address-line2' })}
        {field('tap-ship-city', 'City', 'city', { placeholder: 'Atlanta', autoComplete: 'address-level2', required: true })}
        {field('tap-ship-postcode', 'ZIP code', 'postcode', { placeholder: '30303', autoComplete: 'postal-code', required: true })}
      </div>

      <p className="text-xs text-white/40">United States · standard shipping included</p>

      {error && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-100">{error}</p>}

      <Button type="submit" disabled={!ready || busy} className="min-h-[48px] w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null} {busy ? 'Working…' : submitLabel}
      </Button>

      {showPaymentNote && (
        <p className="text-[11px] leading-relaxed text-white/40">
          Checkout runs in test mode while we finish setup — no real card is charged yet.
        </p>
      )}
    </form>
  );
}