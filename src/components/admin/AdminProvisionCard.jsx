import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Nfc } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import CardProvisioningOutput from '@/components/admin/CardProvisioningOutput';
import { NFC_PRODUCT_TYPES } from '@/lib/nfcProductTypes';

export default function AdminProvisionCard() {
  const [nickname, setNickname] = useState('');
  const [orderId, setOrderId] = useState('');
  const [productType, setProductType] = useState('card');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const provision = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const { data } = await base44.functions.invoke('provisionBaddieLink', { nickname: nickname || 'BaddieLink', order_id: orderId || undefined, product_type: productType });
      if (data.error) throw new Error(data.error);
      setResult(data); setNickname(''); setOrderId('');
    } catch (err) { setError(err.response?.data?.error || err.message || 'Provisioning failed.'); toast({ title: 'Provisioning failed', variant: 'destructive' }); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold flex items-center gap-2"><Nfc className="w-5 h-5 text-fuchsia-400" /> Provision a card</h2>
        <p className="text-sm text-white/60 mt-1">Mint a unique permanent card redirect, a matching QR, and a separate one-time activation secret. No order is submitted or charged.</p>
      </div>
      <form onSubmit={provision} className="max-w-md space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="space-y-1.5">
          <Label htmlFor="prov-type">Product type</Label>
          <select id="prov-type" value={productType} onChange={e => setProductType(e.target.value)} className="w-full h-9 bg-white/5 border border-white/10 rounded-md px-2 text-sm text-white">
            {NFC_PRODUCT_TYPES.map(t => <option key={t.value} value={t.value} className="bg-[#1a1a24]">{t.label}</option>)}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prov-nick">Nickname (optional)</Label>
          <Input id="prov-nick" value={nickname} onChange={e => setNickname(e.target.value.slice(0, 80))} placeholder="e.g. Batch A — pink keychain" className="bg-white/5 border-white/10" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prov-order">Link to paid order ID (optional)</Label>
          <Input id="prov-order" value={orderId} onChange={e => setOrderId(e.target.value)} placeholder="Order id" className="bg-white/5 border-white/10" />
          <p className="text-xs text-white/40">Leave blank to provision a standalone card. If an order id is given, the order must be paid.</p>
        </div>
        {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
        <Button type="submit" disabled={busy} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Nfc className="w-4 h-4" />} Provision card</Button>
      </form>
      {result && <CardProvisioningOutput result={result} onClose={() => setResult(null)} />}
    </div>
  );
}