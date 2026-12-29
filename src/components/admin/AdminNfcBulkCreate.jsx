import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle, Boxes, Download, Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { NFC_PRODUCT_TYPES, nfcProductTypeLabel } from '@/lib/nfcProductTypes';
import { downloadInventoryCsv, downloadFreeCardCsv } from '@/lib/nfcDownloads';
import NfcQrSheet from '@/components/admin/NfcQrSheet';

const MAX_BATCH = 1000;

// Bulk minting of physical products: e.g. "500 BaddieLink NFC keychains" mints
// 500 sequential IDs (BL000001…), 500 permanent /t/ URLs and the matching
// server-generated QR codes.
export default function AdminNfcBulkCreate() {
  const [productType, setProductType] = useState('keychain');
  const [batchType, setBatchType] = useState('paid');
  const [quantity, setQuantity] = useState(25);
  const [nickname, setNickname] = useState('');
  const [busy, setBusy] = useState(false);
  const [batch, setBatch] = useState(null);

  const create = async (e) => {
    e.preventDefault();
    const qty = Math.min(Math.max(parseInt(quantity, 10) || 0, 1), MAX_BATCH);
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke('manageNfcProducts', {
        action: 'create_batch',
        quantity: qty,
        product_type: productType,
        batch_type: batchType,
        nickname: nickname || `${qty} × ${nfcProductTypeLabel(productType)}`,
      });
      if (data?.error) throw new Error(data.error);
      setBatch(data);
      setNickname('');
      toast({ title: `${data.batch.quantity} products created (${data.batch.first_code}–${data.batch.last_code})` });
    } catch (err) {
      toast({ title: err.response?.data?.error || err.message || 'Could not create products', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-semibold flex items-center gap-2"><Boxes className="w-5 h-5 text-fuchsia-400" /> Create products in bulk</h2>
        <p className="text-sm text-white/60 mt-1">Every product gets its own sequential ID, its own permanent link and a matching QR code. Program the NFC chip with that same URL — tap and scan always open the same place, and the member can change their profile any time without reprogramming.</p>
      </div>

      <form onSubmit={create} className="max-w-md space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="space-y-1.5">
          <Label htmlFor="bulk-type">Product type</Label>
          <select id="bulk-type" value={productType} onChange={(e) => setProductType(e.target.value)} className="w-full h-9 bg-white/5 border border-white/10 rounded-md px-2 text-sm text-white">
            {NFC_PRODUCT_TYPES.map((t) => <option key={t.value} value={t.value} className="bg-[#1a1a24]">{t.label}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-batch-type">Batch type</Label>
          <select id="bulk-batch-type" value={batchType} onChange={(e) => setBatchType(e.target.value)} className="w-full h-9 bg-white/5 border border-white/10 rounded-md px-2 text-sm text-white">
            <option value="paid" className="bg-[#1a1a24]">Paid — PIN and activation slip</option>
            <option value="free" className="bg-[#1a1a24]">Free giveaway — no PIN, no slip</option>
          </select>
          <p className="text-xs text-white/40">
            {batchType === 'free'
              ? 'Each card gets its own code and its own activation link (/d/). No PIN is created, printed or stored. Cards stay inactive until a member claims one with an emailed code.'
              : 'Sold cards keep the current behaviour: a private one-time PIN per card and a private activation slip.'}
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-qty">How many</Label>
          <Input id="bulk-qty" type="number" min="1" max={MAX_BATCH} value={quantity} onChange={(e) => setQuantity(e.target.value)} className="bg-white/5 border-white/10" />
          <p className="text-xs text-white/40">Up to {MAX_BATCH} per batch. IDs carry on from the admin-set next ID (BL10001 and up).</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bulk-label">Batch label (optional)</Label>
          <Input id="bulk-label" value={nickname} onChange={(e) => setNickname(e.target.value.slice(0, 80))} placeholder="e.g. Pink keychain run — March" className="bg-white/5 border-white/10" />
        </div>
        <Button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Boxes className="w-4 h-4" />} Create products
        </Button>
      </form>

      {batch && batch.batch.batch_type === 'free' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-5 space-y-3">
            <p className="font-semibold">{batch.batch.quantity} free {nfcProductTypeLabel(batch.batch.product_type)} created</p>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <div><p className="text-xs text-white/50">Code range</p><p className="font-mono text-emerald-300">{batch.batch.first_code} – {batch.batch.last_code}</p></div>
              <div><p className="text-xs text-white/50">Batch</p><p>{batch.batch.nickname}</p></div>
              <div><p className="text-xs text-white/50">Status</p><p>Inactive until claimed</p></div>
            </div>
            <Button variant="outline" onClick={() => downloadFreeCardCsv(batch.products, batch.batch.nickname)} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
              <Download className="w-4 h-4" /> Download printing list (.csv)
            </Button>
            <p className="text-xs text-white/50">One row per card: its ID, its code and its own activation link. Free cards have no PIN and no activation slip — print one QR per card from the sheet below.</p>
          </div>
          <NfcQrSheet products={batch.products} label={batch.batch.nickname} />
        </div>
      )}

      {batch && batch.batch.batch_type !== 'free' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/[0.06] p-5 space-y-3">
            <p className="font-semibold">{batch.batch.quantity} {nfcProductTypeLabel(batch.batch.product_type)} created</p>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <div><p className="text-xs text-white/50">ID range</p><p className="font-mono text-fuchsia-300">{batch.batch.first_code} – {batch.batch.last_code}</p></div>
              <div><p className="text-xs text-white/50">Batch</p><p>{batch.batch.nickname}</p></div>
              <div><p className="text-xs text-white/50">Status</p><p>Unclaimed inventory</p></div>
            </div>
            <Button variant="outline" onClick={() => downloadInventoryCsv(batch.products, batch.batch.nickname)} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
              <Download className="w-4 h-4" /> Download public printing list (.csv)
            </Button>
            <Button variant="outline" onClick={() => downloadInventoryCsv(batch.products, batch.batch.nickname, true)} className="rounded-xl border-amber-400/30 text-amber-200 bg-transparent"><Download className="w-4 h-4" /> Download PRIVATE activation secrets (.csv)</Button>
            <p className="flex items-start gap-1.5 text-xs text-amber-200/80"><AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" /> Only the PRIVATE CSV holds one-time activation secrets. Print secrets on separate packaging and never on the NFC chip, the QR or the product surface. The public /t/ URL alone can never claim or reassign a product.</p>
          </div>

          <NfcQrSheet products={batch.products} label={batch.batch.nickname} />
        </div>
      )}
    </div>
  );
}