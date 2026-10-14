import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Loader2 } from 'lucide-react';
import { downloadQrPng } from '@/lib/nfcDownloads';

// Single-product QR, generated on the server, downloadable as a printable PNG.
export default function NfcProductQrDialog({ product, onClose }) {
  const [qr, setQr] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!product?.card_code) return undefined;
    let active = true;
    setBusy(true);
    setQr(null);
    base44.functions.invoke('getNfcQrCodes', { card_codes: [product.card_code] })
      .then(({ data }) => { if (active) setQr(data?.qrs?.[0] || null); })
      .catch(() => { if (active) setQr(null); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [product?.card_code]);

  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-mono text-base">{product?.card_code}</DialogTitle>
        </DialogHeader>
        <div className="text-center space-y-3">
          {busy && <div className="h-56 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>}
          {!busy && qr && <img src={qr.qr_png} alt={`QR code for ${qr.card_code}`} className="w-56 h-56 mx-auto rounded-xl bg-white p-2" />}
          {!busy && !qr && <p className="h-56 grid place-items-center text-sm text-white/50">QR code unavailable right now.</p>}
          <p className="font-mono text-xs text-white/60 break-all">{qr?.tap_url || product?.tap_url}</p>
          <p className="text-xs text-white/40">This QR encodes only the product's permanent URL. Program the NFC chip with the same URL.</p>
          {qr && (
            <Button onClick={() => downloadQrPng(qr)} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
              <Download className="w-4 h-4" /> Download PNG
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}