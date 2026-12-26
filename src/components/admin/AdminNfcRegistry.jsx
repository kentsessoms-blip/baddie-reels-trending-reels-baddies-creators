import React, { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, QrCode, Repeat, Search } from 'lucide-react';
import AdminNfcReplacementPanel from './AdminNfcReplacementPanel';
import { toast } from '@/components/ui/use-toast';
import { NFC_PRODUCT_TYPES, nfcProductTypeLabel } from '@/lib/nfcProductTypes';
import NfcProductQrDialog from '@/components/admin/NfcProductQrDialog';
import NfcReassignDialog from '@/components/admin/NfcReassignDialog';
import NfcQrSheet from '@/components/admin/NfcQrSheet';

const STATUSES = ['pending', 'active', 'disabled', 'lost', 'replaced'];
const day = (v) => (v ? new Date(v).toLocaleDateString() : '—');

// Admin dashboard for every physical product: claimed/unclaimed, owner,
// username, product type, activation date, activate/deactivate and reassign.
export default function AdminNfcRegistry() {
  const [items, setItems] = useState(null);
  const [counts, setCounts] = useState(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [productType, setProductType] = useState('');
  const [qrProduct, setQrProduct] = useState(null);
  const [reassign, setReassign] = useState(null);
  const [busyCode, setBusyCode] = useState('');
  const [counter, setCounter] = useState(null);
  const [idDraft, setIdDraft] = useState('');
  const [savingId, setSavingId] = useState(false);

  const load = useCallback(async () => {
    setItems(null);
    try {
      const { data } = await base44.functions.invoke('listNfcProducts', {
        q,
        status,
        product_type: productType,
        limit: 200,
      });
      if (data?.error) throw new Error(data.error);
      setItems(data.items || []);
      setCounts(data.counts || null);
      setCounter(data.next_number || null);
    } catch (e) {
      setItems([]);
      toast({ title: e.response?.data?.error || e.message || 'Unable to load products', variant: 'destructive' });
    }
  }, [q, status, productType]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const setCardStatus = async (card, next) => {
    setBusyCode(card.card_code);
    try {
      const { data } = await base44.functions.invoke('manageNfcProducts', { action: 'set_status', card_code: card.card_code, status: next });
      if (data?.error) throw new Error(data.error);
      toast({ title: `${card.card_code} is now ${next}` });
      load();
    } catch (e) {
      toast({ title: e.response?.data?.error || e.message || 'Update failed', variant: 'destructive' });
    } finally {
      setBusyCode('');
    }
  };

  const saveNextId = async () => {
    setSavingId(true);
    try {
      const { data } = await base44.functions.invoke('manageNfcProducts', { action: 'set_next_id', next_number: parseInt(idDraft, 10) });
      if (data?.error) throw new Error(data.error);
      toast({ title: `Next product ID is now BL${String(data.next_number).padStart(5, '0')}` });
      setIdDraft('');
      load();
    } catch (e) {
      toast({ title: e.response?.data?.error || e.message || 'Could not update the counter', variant: 'destructive' });
    } finally {
      setSavingId(false);
    }
  };

  const nextLabel = counter ? `BL${String(counter).padStart(5, '0')}` : '—';

  const stats = [
    { label: 'Products', value: counts?.total },
    { label: 'Claimed', value: counts?.claimed },
    { label: 'Unclaimed', value: counts?.unclaimed },
    { label: 'Active', value: counts?.active },
    { label: 'Deactivated', value: counts?.disabled },
  ];

  return (
    <div className="space-y-5">
      <AdminNfcReplacementPanel />
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs uppercase tracking-wider text-white/40">{s.label}</p>
            <p className="text-xl font-bold mt-1">{s.value ?? '—'}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-white/40">Next product ID to issue</p>
          <p className="font-mono text-lg text-fuchsia-300 mt-1">{nextLabel}</p>
          <p className="text-[11px] text-white/40 mt-1">Raise it any time — it can never be set below the highest ID already issued.</p>
        </div>
        <div className="flex gap-2">
          <Input
            value={idDraft}
            onChange={(e) => setIdDraft(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder={counter ? String(counter) : ''}
            className="w-32 bg-white/5 border-white/10 font-mono"
          />
          <Button onClick={saveNextId} disabled={savingId || !idDraft} className="rounded-xl">
            {savingId ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Set next ID
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ID, username or batch label" className="pl-9 bg-white/5 border-white/10" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 bg-white/5 border border-white/10 rounded-md px-2 text-sm text-white">
          <option value="" className="bg-[#1a1a24]">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s} className="bg-[#1a1a24]">{s}</option>)}
        </select>
        <select value={productType} onChange={(e) => setProductType(e.target.value)} className="h-9 bg-white/5 border border-white/10 rounded-md px-2 text-sm text-white">
          <option value="" className="bg-[#1a1a24]">All product types</option>
          {NFC_PRODUCT_TYPES.map((t) => <option key={t.value} value={t.value} className="bg-[#1a1a24]">{t.label}</option>)}
        </select>
      </div>

      {items === null ? <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /> : (
        <div className="hidden rounded-2xl border border-white/10 overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Product</th>
                <th className="text-left px-4 py-3 font-medium">Type</th>
                <th className="text-left px-4 py-3 font-medium">Customer</th>
                <th className="text-left px-4 py-3 font-medium">Username</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Claimed</th>
                <th className="text-left px-4 py-3 font-medium">Activated</th>
                <th className="text-left px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(items || []).map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-fuchsia-400">{c.card_code}</p>
                    <p className="text-[11px] text-white/40">{c.nickname || '—'}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{nfcProductTypeLabel(c.product_type)}</td>
                  <td className="px-4 py-3 text-xs">{c.owner_email || <span className="text-white/40">Unclaimed</span>}</td>
                  <td className="px-4 py-3 text-xs">{c.assigned_username ? `@${c.assigned_username}` : '—'}</td>
                  <td className="px-4 py-3">
                    {busyCode === c.card_code ? <Loader2 className="w-4 h-4 animate-spin text-fuchsia-400" /> : (
                      <select value={c.status} onChange={(e) => setCardStatus(c, e.target.value)} className="bg-white/5 border border-white/10 rounded px-2 py-1 text-xs">
                        {STATUSES.map((s) => <option key={s} value={s} className="bg-[#1a1a24]">{s}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${c.claimed ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-200'}`}>
                      {c.claimed ? 'Claimed' : 'Unclaimed'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/50">{day(c.activated_date)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" aria-label={`QR code for ${c.card_code}`} onClick={() => setQrProduct(c)}><QrCode className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" aria-label={`Reassign ${c.card_code}`} onClick={() => setReassign(c)}><Repeat className="w-4 h-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
              {(items || []).length === 0 && <tr><td colSpan={8} className="px-4 py-10 text-center text-white/40">No products match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* Stacked cards below md; the table above is untouched from md up. */}
      {items !== null && (
        <div className="space-y-3 md:hidden">
          {(items || []).map((c) => (
            <div key={c.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-sm text-fuchsia-400">{c.card_code}</p>
                  <p className="text-xs text-white/40">{c.nickname || '—'}</p>
                </div>
                <span className={`shrink-0 px-2 py-1 rounded-full text-[10px] font-semibold ${c.claimed ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-200'}`}>
                  {c.claimed ? 'Claimed' : 'Unclaimed'}
                </span>
              </div>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-white/45">Type</dt><dd>{nfcProductTypeLabel(c.product_type)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Customer</dt><dd className="truncate">{c.owner_email || 'Unclaimed'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Username</dt><dd>{c.assigned_username ? `@${c.assigned_username}` : '—'}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-white/45">Activated</dt><dd className="text-white/70">{day(c.activated_date)}</dd></div>
              </dl>
              <div className="mt-3 flex items-center gap-2">
                {busyCode === c.card_code ? <Loader2 className="w-4 h-4 animate-spin text-fuchsia-400" /> : (
                  <select value={c.status} onChange={(e) => setCardStatus(c, e.target.value)} aria-label={`Status for ${c.card_code}`} className="h-11 flex-1 rounded-xl bg-white/5 border border-white/10 px-2 text-sm text-white">
                    {STATUSES.map((s) => <option key={s} value={s} className="bg-[#1a1a24]">{s}</option>)}
                  </select>
                )}
                <Button size="icon" variant="ghost" aria-label={`QR code for ${c.card_code}`} onClick={() => setQrProduct(c)}><QrCode className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" aria-label={`Reassign ${c.card_code}`} onClick={() => setReassign(c)}><Repeat className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
          {(items || []).length === 0 && <p className="rounded-2xl border border-white/10 px-4 py-8 text-center text-sm text-white/40">No products match these filters.</p>}
        </div>
      )}

      {/* Print or download the QRs for whatever the filters currently show —
          e.g. search a batch label to get the whole run in one sheet. */}
      {items && items.length > 1 && (
        <NfcQrSheet products={items} label={q || (productType ? nfcProductTypeLabel(productType) : 'BaddieLink products')} />
      )}

      {qrProduct && <NfcProductQrDialog product={qrProduct} onClose={() => setQrProduct(null)} />}
      {reassign && <NfcReassignDialog product={reassign} onClose={() => setReassign(null)} onDone={load} />}
    </div>
  );
}