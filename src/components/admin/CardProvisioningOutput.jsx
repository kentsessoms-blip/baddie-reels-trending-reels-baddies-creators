import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, Check, QrCode, AlertTriangle, Nfc } from 'lucide-react';
import { downloadQrPng } from '@/lib/nfcDownloads';
import { toast } from '@/components/ui/use-toast';

// Admin/operator encoding output for a provisioned card: permanent redirect URL,
// matching QR, and the separate one-time activation secret. The secret is never
// placed in the public NFC/QR destination. No order is submitted or charged here.
export default function CardProvisioningOutput({ result, onClose }) {
  const [copied, setCopied] = useState('');
  const [revealPin, setRevealPin] = useState(false);
  const [qr, setQr] = useState('');
  const code = result?.card?.card_code;
  useEffect(() => {
    if (!code) return undefined;
    let active = true;
    base44.functions.invoke('getNfcQrCodes', { card_codes: [code] })
      .then(({ data }) => { if (active) setQr(data?.qrs?.[0]?.qr_png || ''); })
      .catch(() => { if (active) setQr(''); });
    return () => { active = false; };
  }, [code]);
  if (!result) return null;
  const { card, tap_url, pin } = result;
  const copy = async (k, v) => { try { await navigator.clipboard.writeText(v); setCopied(k); setTimeout(() => setCopied(''), 2000); } catch { toast({ title: 'Copy failed', variant: 'destructive' }); } };

  return (
    <div className="rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/[0.06] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <p className="font-semibold flex items-center gap-2"><Nfc className="w-4 h-4 text-fuchsia-400" /> Card provisioned</p>
        {onClose && <button onClick={onClose} className="text-xs text-white/50 hover:text-white">Dismiss</button>}
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div>
            <p className="text-xs text-white/50 mb-1">Card code</p>
            <code className="block rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm text-fuchsia-300">{card.card_code}</code>
          </div>
          <div>
            <p className="text-xs text-white/50 mb-1">Permanent redirect URL (encode on NFC chip + QR)</p>
            <div className="flex gap-2">
              <code className="flex-1 min-w-0 break-all rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-xs text-white/70">{tap_url}</code>
              <Button size="icon" variant="ghost" onClick={() => copy('url', tap_url)} aria-label="Copy URL">{copied === 'url' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}</Button>
            </div>
          </div>
          <div>
            <p className="text-xs text-white/50 mb-1">One-time activation secret (print separately, never on NFC/QR)</p>
            <div className="flex gap-2">
              <Input readOnly value={revealPin ? pin : '••••••••••••••••'} className="bg-black/40 border-white/10 font-mono text-sm" />
              <Button size="sm" variant="outline" onClick={() => setRevealPin(v => !v)} className="bg-transparent border-white/15 text-white hover:bg-white/10">{revealPin ? 'Hide' : 'Reveal'}</Button>
              <Button size="icon" variant="ghost" onClick={() => copy('pin', pin)} aria-label="Copy secret">{copied === 'pin' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}</Button>
            </div>
            <p className="text-xs text-amber-200/80 mt-1">Show this once. Record it now. It is the only thing that lets a customer activate this card.</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="text-center">
            <p className="text-xs text-white/50 mb-1 flex items-center justify-center gap-1"><QrCode className="w-3.5 h-3.5" /> QR for the card URL (generated on the server)</p>
            {qr ? (
              <div><img src={qr} alt={`QR code for ${tap_url}`} className="w-40 h-40 mx-auto rounded-lg bg-white p-2" /><Button size="sm" variant="outline" onClick={() => downloadQrPng({ card_code: code, qr_png: qr })}>Download PNG</Button></div>
            ) : (
              <div className="w-40 h-40 mx-auto rounded-lg bg-white/5 grid place-items-center text-xs text-white/40">Building QR…</div>
            )}
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-white/10 bg-black/30 p-3 text-xs text-white/70 space-y-1.5">
        <p className="font-semibold text-white/80">Encoding instructions for the supplier / operator</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Encode the NFC chip with the permanent redirect URL above (URL/URI record).</li>
          <li>Print or pack the QR matching the same URL.</li>
          <li>Print the one-time activation secret on separate packaging (scratch-off or insert). Never on the NFC chip or QR.</li>
          <li>The public URL alone cannot activate, claim, or reassign the card.</li>
        </ol>
        <p className="flex items-start gap-1.5 text-amber-200/80"><AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" /> Supplier NFC preprogramming is the intended product requirement, not a verified supplier capability. Confirm encoding with your operator before shipping. No order is submitted or charged by provisioning here.</p>
      </div>
    </div>
  );
}