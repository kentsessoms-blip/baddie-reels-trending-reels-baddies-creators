import React, { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, RefreshCw, Crown, Nfc, Truck } from 'lucide-react';
import { TAP_PRODUCTS, TAP_PRODUCT_IDS } from '@/lib/tapProducts';

// Admin view of the physical tap lineup: one simple table — product, member,
// shipping address, status (New / Packed / Shipped) and the tap ID.
//
// Moving an order to Packed or Shipped assigns the next BLxxxxx ID if it does not
// have one yet, so the product is already live when it goes out. That reuses the
// existing provisioning path, which also refuses to provision an unpaid order.
const STAGES = [
  { id: 'new_order', label: 'New', color: 'border-sky-500/30 bg-sky-500/20 text-sky-300' },
  { id: 'production', label: 'Packed', color: 'border-orange-500/30 bg-orange-500/20 text-orange-300' },
  { id: 'shipped', label: 'Shipped', color: 'border-cyan-500/30 bg-cyan-500/20 text-cyan-300' },
];

const productLabel = (id) => TAP_PRODUCTS.find((p) => p.id === id)?.label || id;
const productTypeFor = (id) => (id === 'tap_sticker' ? 'sticker' : 'pvc_card');
const stageOf = (status) => STAGES.find((s) => s.id === status) || STAGES[0];

export default function AdminTapOrders() {
  const { toast } = useToast();
  const [rows, setRows] = useState(null);
  const [busyId, setBusyId] = useState('');
  const [tracking, setTracking] = useState({});

  const load = useCallback(async () => {
    try {
      const page = await base44.entities.CardOrder.filter(
        { product: { $in: TAP_PRODUCT_IDS } },
        { sort: '-created_date', limit: 200 },
      );
      setRows(page.items || []);
    } catch {
      setRows([]);
      toast({ title: 'Could not load tap orders', variant: 'destructive' });
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const assignId = async (order, silent = false) => {
    setBusyId(order.id);
    try {
      const { data } = await base44.functions.invoke('provisionBaddieLink', {
        order_id: order.id,
        nickname: `@${order.handle || 'member'} · ${productLabel(order.product)}`,
        product_type: productTypeFor(order.product),
      });
      if (!silent) toast({ title: `Tap ID ${data?.card?.card_code || ''} assigned` });
      return true;
    } catch (err) {
      toast({ title: err.response?.data?.error || 'Could not assign a tap ID', variant: 'destructive' });
      return false;
    } finally {
      setBusyId('');
    }
  };

  const setStage = async (order, stageId) => {
    if (stageId !== 'new_order' && !order.card_code) {
      const ok = await assignId(order, true);
      if (!ok) return;
    }
    setBusyId(order.id);
    try {
      await base44.entities.CardOrder.update(order.id, { status: stageId });
      await load();
    } catch {
      toast({ title: 'Update failed', variant: 'destructive' });
    } finally {
      setBusyId('');
    }
  };

  const saveTracking = async (order) => {
    const value = String(tracking[order.id] ?? order.tracking_number ?? '').trim();
    setBusyId(order.id);
    try {
      await base44.entities.CardOrder.update(order.id, { tracking_number: value });
      toast({ title: 'Tracking saved' });
      await load();
    } catch {
      toast({ title: 'Update failed', variant: 'destructive' });
    } finally {
      setBusyId('');
    }
  };

  if (rows === null) {
    return <div className="grid place-items-center py-10"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Tap product orders</h2>
          <p className="mt-1 text-sm text-white/55">
            {rows.length} order{rows.length === 1 ? '' : 's'} · free-with-Premium and paid orders together. Ships in 1-2 weeks.
          </p>
        </div>
        <Button onClick={load} variant="outline" className="rounded-xl border-white/15 bg-transparent text-white hover:bg-white/10">
          <RefreshCw className="h-4 w-4" /> Refresh
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 py-10 text-center text-sm text-white/40">No tap product orders yet.</p>
      ) : (
        <div className="hidden overflow-x-auto rounded-2xl border border-white/10 md:block">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-left text-[11px] uppercase tracking-wider text-white/50">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Member</th>
                <th className="px-4 py-3 font-medium">Ship to</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Tap ID</th>
                <th className="px-4 py-3 font-medium">Tracking</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((o) => {
                const stage = stageOf(o.status);
                return (
                  <tr key={o.id} className="align-top hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <p className="font-medium">{productLabel(o.product)}</p>
                      <p className="font-mono text-[10px] text-white/40">{o.order_number}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {o.included_benefit && !o.amount ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-200">
                            <Crown className="h-3 w-3" /> Free with Premium
                          </span>
                        ) : (
                          <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-white/60">${(o.amount || 0).toFixed(2)}</span>
                        )}
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] ${o.payment_status === 'paid' ? 'border-emerald-400/30 text-emerald-200' : 'border-amber-400/30 text-amber-200'}`}>
                          {o.payment_status}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] text-white/30">{new Date(o.created_date).toLocaleDateString()}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.customer_name}</p>
                      {o.handle && <p className="text-xs text-fuchsia-400">@{o.handle}</p>}
                      <p className="text-[10px] text-white/40">{o.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-white/60">
                      <p className="text-white/75">{o.shipping_name}</p>
                      <p>{o.shipping_address_line1}{o.shipping_address_line2 ? `, ${o.shipping_address_line2}` : ''}</p>
                      <p>{o.shipping_city} {o.shipping_postcode} {o.shipping_country_code}</p>
                      {o.shipping_phone && <p className="text-white/40">{o.shipping_phone}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) => setStage(o, e.target.value)}
                        disabled={busyId === o.id}
                        aria-label={`Status for order ${o.order_number}`}
                        className={`rounded-lg border px-2 py-1.5 text-xs font-medium ${stage.color}`}
                      >
                        {STAGES.map((s) => <option key={s.id} value={s.id} className="bg-[#1a1a24] text-white">{s.label}</option>)}
                      </select>
                      {busyId === o.id && <Loader2 className="mt-1 h-3.5 w-3.5 animate-spin text-fuchsia-400" />}
                    </td>
                    <td className="px-4 py-3">
                      {o.card_code ? (
                        <>
                          <p className="font-mono text-xs text-fuchsia-300">{o.card_code}</p>
                          {o.nfc_url && (
                            <a href={o.nfc_url} target="_blank" rel="noreferrer" className="text-[10px] text-white/50 hover:text-fuchsia-400">open /t/ link</a>
                          )}
                        </>
                      ) : (
                        <Button size="sm" onClick={() => assignId(o)} disabled={busyId === o.id} className="h-7 rounded-lg bg-white/10 text-xs text-white hover:bg-white/20">
                          <Nfc className="h-3 w-3" /> Assign
                        </Button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Input
                        value={tracking[o.id] ?? o.tracking_number ?? ''}
                        onChange={(e) => setTracking({ ...tracking, [o.id]: e.target.value })}
                        placeholder="Tracking #"
                        aria-label={`Tracking for order ${o.order_number}`}
                        className="h-8 w-36 border-white/10 bg-white/5 text-xs"
                      />
                      <Button size="sm" variant="ghost" onClick={() => saveTracking(o)} disabled={busyId === o.id} className="mt-1 h-7 text-xs text-white/60 hover:text-white">
                        <Truck className="h-3 w-3" /> Save
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Stacked cards below md; the table above is untouched from md up. */}
      {rows.length > 0 && (
        <div className="space-y-3 md:hidden">
          {rows.map((o) => {
            const stage = stageOf(o.status);
            return (
              <div key={o.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium">{productLabel(o.product)}</p>
                    <p className="font-mono text-[10px] text-white/40">{o.order_number}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${stage.color}`}>{stage.label}</span>
                </div>
                <p className="mt-1 text-sm">{o.customer_name}{o.handle && <span className="text-fuchsia-400"> · @{o.handle}</span>}</p>
                <p className="text-xs text-white/40">{o.email}</p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-white/45">Ship to</dt>
                    <dd className="text-right text-white/75">{o.shipping_name}<br />{o.shipping_address_line1}{o.shipping_address_line2 ? `, ${o.shipping_address_line2}` : ''}<br />{o.shipping_city} {o.shipping_postcode} {o.shipping_country_code}</dd>
                  </div>
                  <div className="flex justify-between gap-3"><dt className="text-white/45">Tap ID</dt><dd className="font-mono text-xs text-fuchsia-300">{o.card_code || '—'}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-white/45">Payment</dt><dd className="text-right text-white/70">{o.included_benefit && !o.amount ? 'Free with Premium' : `$${(o.amount || 0).toFixed(2)}`} · {o.payment_status}</dd></div>
                </dl>
                <div className="mt-3 space-y-2">
                  <select
                    value={o.status}
                    onChange={(e) => setStage(o, e.target.value)}
                    disabled={busyId === o.id}
                    aria-label={`Status for order ${o.order_number}`}
                    className={`min-h-[44px] w-full rounded-xl border px-2 text-sm font-medium ${stage.color}`}
                  >
                    {STAGES.map((s) => <option key={s.id} value={s.id} className="bg-[#1a1a24] text-white">{s.label}</option>)}
                  </select>
                  {!o.card_code && (
                    <Button size="sm" onClick={() => assignId(o)} disabled={busyId === o.id} className="h-11 w-full rounded-xl bg-white/10 text-sm text-white hover:bg-white/20">
                      <Nfc className="h-3 w-3" /> Assign tap ID
                    </Button>
                  )}
                  <div className="flex gap-2">
                    <Input
                      value={tracking[o.id] ?? o.tracking_number ?? ''}
                      onChange={(e) => setTracking({ ...tracking, [o.id]: e.target.value })}
                      placeholder="Tracking #"
                      aria-label={`Tracking for order ${o.order_number}`}
                      className="h-11 flex-1 border-white/10 bg-white/5 text-sm"
                    />
                    <Button size="sm" variant="ghost" onClick={() => saveTracking(o)} disabled={busyId === o.id} className="h-11 rounded-xl text-sm text-white/70 hover:text-white">
                      <Truck className="h-4 w-4" /> Save
                    </Button>
                  </div>
                  {busyId === o.id && <Loader2 className="h-4 w-4 animate-spin text-fuchsia-400" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-white/40">
        Moving an order to Packed or Shipped assigns the next BL tap ID automatically, so the physical product ships already pointing at the member's live link. An unpaid order is refused by that step — nothing ships before payment is confirmed.
      </p>
    </div>
  );
}