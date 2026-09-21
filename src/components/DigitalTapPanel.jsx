import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Lock, Nfc, QrCode, Smartphone } from "lucide-react";
import DigitalTapQRModal from "@/components/DigitalTapQRModal";

export default function DigitalTapPanel({ profile, onUpgrade }) {
  const [state, setState] = useState({ loading: true });
  const [showQr, setShowQr] = useState(false);
  const isAndroid = /Android/i.test(navigator.userAgent);
  useEffect(() => { (async () => {
    try { const res = await base44.functions.invoke("setupDigitalTap", {}); setState({ loading: false, ...res.data }); }
    catch (error) { setState({ loading: false, eligible: false, reason: error.response?.data?.error || "Digital Tap is unavailable." }); }
  })(); }, [profile.id, profile.stripe_subscription_id]);
  const track = (event) => state.card_id && base44.functions.invoke("recordDigitalTapEvent", { card_id: state.card_id, event }).catch(() => {});
  const openQr = () => { track("qr_open"); setShowQr(true); };
  const phoneTap = () => { track("phone_tap_attempt"); toast({ title: "QR opened instead", description: "Mobile browsers cannot broadcast as an NFC card yet. Scan or share this code phone-to-phone." }); setShowQr(true); };
  if (state.loading) return <div className="p-5 rounded-2xl border border-white/10 bg-white/5 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-fuchsia-400" /></div>;
  if (!state.eligible) return <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.03] flex items-start gap-3"><div className="w-10 h-10 rounded-xl bg-white/5 grid place-items-center"><Lock className="w-5 h-5 text-white/40" /></div><div className="flex-1"><h2 className="font-bold">Digital Tap</h2><p className="text-xs text-white/45 mt-1">{state.reason || "Paid members can share phone-to-phone instantly."}</p><Button onClick={onUpgrade} size="sm" className="mt-3 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">Upgrade to unlock</Button></div></div>;
  return <>
    <div className="p-5 rounded-2xl border border-fuchsia-500/25 bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5">
      <div className="flex items-start gap-3"><div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 grid place-items-center"><Smartphone className="w-5 h-5 text-fuchsia-300" /></div><div><h2 className="font-bold">Digital Tap</h2><p className="text-xs text-white/50 mt-1">Share instantly while your physical card is on the way—or use it as your backup.</p></div></div>
      <div className={`grid ${isAndroid ? "grid-cols-2" : "grid-cols-1"} gap-3 mt-4`}><Button onClick={openQr} className="h-12 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500"><QrCode className="w-4 h-4 mr-2" />{isAndroid ? "Show QR" : "Show QR / Send to phone"}</Button>{isAndroid && <Button onClick={phoneTap} variant="outline" className="h-12 rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10"><Nfc className="w-4 h-4 mr-2" />Activate Phone Tap</Button>}</div>
      {isAndroid && <p className="text-[10px] text-white/35 mt-3">Android web browsers cannot broadcast as an NFC card; Phone Tap automatically opens the universal QR fallback.</p>}
    </div>
    <DigitalTapQRModal open={showQr} onClose={() => setShowQr(false)} tapUrl={state.tap_url} displayName={profile.display_name} onShare={() => track("qr_share")} />
  </>;
}