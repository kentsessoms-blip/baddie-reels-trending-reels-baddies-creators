import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertTriangle, Copy, Loader2, RotateCcw, UserCog } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';

// Move a product to another customer account, or return it to inventory.
export default function NfcReassignDialog({ product, onClose, onDone }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState('');
  const [newSecret, setNewSecret] = useState('');

  const run = async (action) => {
    setBusy(action);
    try {
      const { data } = await base44.functions.invoke('manageNfcProducts', {
        action,
        card_code: product.card_code,
        ...(action === 'reassign' ? { email: email.trim().toLowerCase() } : {}),
      });
      if (data?.error) throw new Error(data.error);
      if (action === 'reassign') {
        toast({ title: `${product.card_code} reassigned`, description: `${data.owner_email} activates it by tapping the product and choosing their username.` });
        onDone();
        onClose();
      } else {
        setNewSecret(data.claim_secret);
        onDone();
      }
    } catch (e) {
      toast({ title: e.response?.data?.error || e.message || 'Update failed', variant: 'destructive' });
    } finally {
      setBusy('');
    }
  };

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reassign {product?.card_code}</DialogTitle>
        </DialogHeader>

        {newSecret ? (
          <div className="space-y-3">
            <p className="text-sm text-white/70">{product.card_code} is back in unclaimed inventory. This new one-time activation secret is shown once — record it now and print it on separate packaging, never on the chip or QR.</p>
            <div className="flex gap-2">
              <Input readOnly value={newSecret} className="bg-black/40 border-white/10 font-mono text-sm" />
              <Button size="icon" variant="ghost" aria-label="Copy secret" onClick={() => navigator.clipboard.writeText(newSecret).catch(() => {})}><Copy className="w-4 h-4" /></Button>
            </div>
            <Button onClick={onClose} className="w-full rounded-xl">Done</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-white/60">Current owner: <span className="text-white">{product?.owner_email || 'nobody — unclaimed inventory'}</span></p>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="customer@email.com" className="bg-white/5 border-white/10" />
              <p className="text-xs text-white/40">They need a BaddieLink account already. Once assigned they activate by tapping the product or opening its /t/ link and choosing their username.</p>
              <Button disabled={busy !== '' || !email.trim()} onClick={() => run('reassign')} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
                {busy === 'reassign' ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCog className="w-4 h-4" />} Reassign to this customer
              </Button>
            </div>
            <div className="border-t border-white/10 pt-4 space-y-2">
              <Button variant="outline" disabled={busy !== ''} onClick={() => run('unassign')} className="w-full rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                {busy === 'unassign' ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />} Return to inventory
              </Button>
              <p className="flex items-start gap-1.5 text-xs text-amber-200/80"><AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" /> Returning to inventory detaches it from its profile and issues a new activation secret.</p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}