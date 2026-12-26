import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Hash, QrCode, Copy, Check, Download, ExternalLink, Nfc, Loader2, AlertTriangle, ShieldOff } from "lucide-react";
import { toPngDataUrl } from "@/lib/qrCode";
import { useQrDataUrl } from "@/hooks/useQrDataUrl";

// Owner view of the one stable member number + canonical QR identity, the
// active primary card, the profile share link, and the lost-card retire flow.
export default function MemberIdentityPanel({ user, profile }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState('');
  const [confirmRevoke, setConfirmRevoke] = useState(null);
  const [revoking, setRevoking] = useState(false);

  const load = async () => {
    try {
      const { data: d } = await base44.functions.invoke("getOrCreateMemberIdentity", {});
      if (d.error) throw new Error(d.error);
      setData(d);
    } catch (e) {
      toast({ title: e.response?.data?.error || e.message || "Unable to load identity", variant: "destructive" });
    } finally { setLoading(false); }
  };
  useEffect(() => { if (user?.id) load(); }, [user?.id]);

  const copy = async (k, v) => {
    try { await navigator.clipboard.writeText(v); setCopied(k); setTimeout(() => setCopied(''), 2000); }
    catch { toast({ title: "Copy failed", variant: "destructive" }); }
  };

  const downloadQr = async () => {
    if (!data?.qr_url) return;
    try {
      const dataUrl = await toPngDataUrl(data.qr_url, { margin: 6, width: 600 });
      const a = document.createElement("a");
      a.href = dataUrl; a.download = `baddielink-${data.member_number}.png`;
      document.body.appendChild(a); a.click(); a.remove();
    } catch {
      toast({ title: "Could not generate QR", variant: "destructive" });
    }
  };

  const doRevoke = async () => {
    if (!confirmRevoke) return;
    setRevoking(true);
    try {
      const { data: d } = await base44.functions.invoke("revokeMyCard", { card_id: confirmRevoke.id });
      if (d.error) throw new Error(d.error);
      toast({ title: "Card reported lost", description: "Your member number and digital QR are unchanged. Claim a replacement card anytime." });
      setConfirmRevoke(null);
      await load();
    } catch (e) {
      toast({ title: e.response?.data?.error || e.message || "Unable to retire card", variant: "destructive" });
    } finally { setRevoking(false); }
  };

  const { dataUrl: qrImg } = useQrDataUrl(data?.qr_url || "", { margin: 4, width: 240 });

  if (loading) return <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  if (!data) return null;

  const hasCard = !!data.primary_card;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-center gap-2">
          <Hash className="w-5 h-5 text-fuchsia-400" />
          <h2 className="font-semibold">My BaddieLink Identity</h2>
        </div>
        <p className="text-sm text-white/60 mt-1">Your one stable member number and canonical QR. These never change and aren't a password — they just identify your BaddieLink.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Member number + share link */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
          <div>
            <p className="text-xs text-white/50 mb-1">Permanent Member ID</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 min-w-0 break-all rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-sm sm:text-lg font-semibold tracking-wide text-fuchsia-300">{data.member_id || data.member_number}</code>
              <Button size="icon" variant="ghost" onClick={() => copy('num', data.member_id || data.member_number)} aria-label="Copy member number">{copied === 'num' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}</Button>
            </div>
            <p className="text-[11px] text-white/40 mt-1">Assigned once. Not a credential — it can't unlock your account or records. Legacy reference: {data.member_number}.</p>
          </div>
          <div>
            <p className="text-xs text-white/50 mb-1">Profile share link</p>
            {data.profile_url ? (
              <div className="flex items-center gap-2">
                <code className="flex-1 min-w-0 break-all rounded-lg bg-black/40 border border-white/10 px-3 py-2 text-xs text-white/70">{data.profile_url}</code>
                <Button size="icon" variant="ghost" onClick={() => copy('purl', data.profile_url)} aria-label="Copy profile link">{copied === 'purl' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}</Button>
                <a href={data.profile_url} target="_blank" rel="noreferrer"><Button size="icon" variant="ghost" aria-label="Open profile"><ExternalLink className="w-4 h-4" /></Button></a>
              </div>
            ) : <p className="text-xs text-white/40">No public profile yet.</p>}
          </div>
        </div>

        {/* Canonical QR */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
          <p className="text-xs text-white/50 flex items-center gap-1.5"><QrCode className="w-3.5 h-3.5" /> Canonical QR (digital, no card needed)</p>
          <div className="flex flex-col items-center">
            <div className="inline-block p-2 bg-white rounded-lg">{qrImg ? <img src={qrImg} alt={`QR for ${data.qr_url}`} className="w-40 h-40" /> : <div className="w-40 h-40 animate-pulse rounded bg-white/20" />}</div>
            <code className="mt-2 block break-all text-[10px] text-white/50 max-w-[220px] text-center">{data.qr_url}</code>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={downloadQr} className="flex-1 bg-transparent border-white/15 text-white hover:bg-white/10"><Download className="w-3.5 h-3.5" /> Download QR</Button>
            <Button size="sm" variant="outline" onClick={() => copy('qr', data.qr_url)} className="flex-1 bg-transparent border-white/15 text-white hover:bg-white/10">{copied === 'qr' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy link</Button>
          </div>
        </div>
      </div>

      {/* Active primary card + lost-card flow */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
        <p className="text-xs text-white/50 flex items-center gap-1.5"><Nfc className="w-3.5 h-3.5" /> Active primary card</p>
        {hasCard ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{data.primary_card.assigned_username ? `@${data.primary_card.assigned_username}` : 'My Baddie Card'}</p>
                <p className="font-mono text-xs text-fuchsia-400">{data.primary_card.card_code}</p>
              </div>
              <span className="px-2 py-0.5 rounded-md border text-[10px] font-medium bg-emerald-500/15 text-emerald-300 border-emerald-500/30">{data.primary_card.status}</span>
            </div>
            <p className="text-xs text-white/50">You can own multiple active products. Each has its own device ID. Adding or replacing a product does not change your permanent Member ID or digital QR.</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" variant="outline" onClick={() => setConfirmRevoke(data.primary_card)} className="bg-transparent border-rose-500/30 text-rose-300 hover:bg-rose-500/10"><ShieldOff className="w-3.5 h-3.5" /> Report lost / replace</Button>
              <Link to="/dashboard?tab=mycards"><Button size="sm" variant="outline" className="bg-transparent border-white/15 text-white hover:bg-white/10"><Nfc className="w-3.5 h-3.5" /> Manage devices / replacement</Button></Link>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-white/50">No active card linked. Your digital QR is independent of your physical products. Open My NFC Devices to request a replacement.</p>
            <div className="flex flex-wrap gap-2"><Link to="/dashboard?tab=mycards"><Button size="sm" variant="outline">My NFC Devices</Button></Link><Link to="/register-card"><Button size="sm" className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500"><Nfc className="w-3.5 h-3.5" /> Activate a card</Button></Link></div>
          </div>
        )}
      </div>

      {/* Confirm revoke */}
      {confirmRevoke && (
        <div role="dialog" aria-label="Confirm lost card" className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-5 space-y-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-rose-200"><AlertTriangle className="w-4 h-4" /> Report this card lost?</p>
          <p className="text-sm text-white/60">Card <code className="text-fuchsia-300">{confirmRevoke.card_code}</code> will be retired and can no longer be tapped. <strong>Your member number and canonical QR are preserved.</strong> Claim a replacement card anytime. This can't be undone, and a card can't be transferred to another account.</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={doRevoke} disabled={revoking} className="bg-rose-600 hover:bg-rose-700">{revoking ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldOff className="w-4 h-4" />} Yes, retire it</Button>
            <Button size="sm" variant="outline" onClick={() => setConfirmRevoke(null)} disabled={revoking} className="bg-transparent border-white/15 text-white hover:bg-white/10">Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}