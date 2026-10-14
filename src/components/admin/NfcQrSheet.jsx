import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Download, Loader2, Printer, QrCode } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { downloadQrZip, printQrSheet } from '@/lib/nfcDownloads';

const PAGE = 200;
const PREVIEW = 24;

// Server-generated QR codes for a set of products. Each QR encodes only that
// product's permanent /t/ URL, so printing them now never needs redoing.
export default function NfcQrSheet({ products = [], label = '' }) {
  const [qrs, setQrs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);

  const generate = async () => {
    setBusy(true);
    setQrs([]);
    setProgress(0);
    const out = [];
    try {
      for (let i = 0; i < products.length; i += PAGE) {
        const chunk = products.slice(i, i + PAGE).map((p) => p.card_code);
        const { data } = await base44.functions.invoke('getNfcQrCodes', { card_codes: chunk });
        if (data?.error) throw new Error(data.error);
        out.push(...(data?.qrs || []));
        setProgress(out.length);
      }
      setQrs(out);
      toast({ title: `${out.length} QR codes ready` });
    } catch (e) {
      toast({ title: e.response?.data?.error || e.message || 'Unable to build QR codes', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold flex items-center gap-2"><QrCode className="w-4 h-4 text-fuchsia-400" /> QR codes for this batch</p>
          <p className="text-xs text-white/50 mt-1">Generated on the server as PNG images. Each one encodes the product's own /t/ URL — the exact URL programmed on its NFC chip.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={generate} disabled={busy || !products.length} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
            {busy ? `Building ${progress}/${products.length}` : `Generate ${products.length} QR codes`}
          </Button>
          {qrs.length > 0 && (
            <>
              <Button variant="outline" onClick={() => downloadQrZip(qrs, label)} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                <Download className="w-4 h-4" /> Download PNGs (.zip)
              </Button>
              <Button variant="outline" onClick={() => printQrSheet(qrs, label)} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                <Printer className="w-4 h-4" /> Print sheet
              </Button>
            </>
          )}
        </div>
      </div>

      {qrs.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {qrs.slice(0, PREVIEW).map((q) => (
              <div key={q.card_code} className="rounded-xl bg-black/30 border border-white/10 p-2 text-center">
                <img src={q.qr_png} alt={`QR code for ${q.card_code}`} className="w-full rounded-lg bg-white p-1" />
                <p className="mt-1 font-mono text-[10px] text-white/60">{q.card_code}</p>
              </div>
            ))}
          </div>
          {qrs.length > PREVIEW && (
            <p className="text-xs text-white/40">Showing the first {PREVIEW} of {qrs.length}. Download the .zip or print the sheet to get every code.</p>
          )}
        </>
      )}
    </div>
  );
}