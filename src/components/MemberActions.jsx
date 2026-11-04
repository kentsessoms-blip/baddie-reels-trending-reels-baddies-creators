import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Apple, Smartphone, Share2, Nfc, RefreshCw, Loader2, QrCode, Info } from "lucide-react";
import ShowQRModal from "@/components/ShowQRModal";
import { profileUrl } from "@/lib/profileUrl";
import { trialDaysLabel, formatTrialDate } from "@/lib/premiumTrialCopy";

// Premium is the only paid tier; the retired values stay listed so an existing
// paid member never loses their perks in the meantime.
const ENTITLED_PLANS = ["premium", "basic", "pro", "vip"];
const ACTIVE_STATUSES = ["active", "trialing"];

// Billing status line — comes from the authoritative server entitlement when it is
// available (purchased plan, or an active/expired server-timestamped trial).
function billingLineFor(entitlement, planEntitled) {
  if (!entitlement) return planEntitled ? "Paid plan active" : "Free plan";
  const trial = entitlement.trial;
  if (entitlement.premium) {
    return entitlement.source === "trial"
      ? `Premium trial · ${trialDaysLabel(trial?.days_left)} · ends ${formatTrialDate(trial?.ends_at)}`
      : `${entitlement.plan_label} plan active`;
  }
  if (trial) return `Premium trial ended ${formatTrialDate(trial.ends_at)} — you're on Free`;
  if (entitlement.eligible_for_trial) return "Free plan — your 14-day Premium trial is available";
  return "Free plan";
}

export default function MemberActions({ profile, user, entitlement }) {
  const [busy, setBusy] = useState("");
  const [passes, setPasses] = useState([]);
  const [appleSetup, setAppleSetup] = useState(null);
  const [googleSetup, setGoogleSetup] = useState(null);
  const [showQr, setShowQr] = useState(false);
  const [nearbyMode, setNearbyMode] = useState(false);

  const username = profile?.username || "";
  const canonicalUrl = profileUrl(username);
  const isEntitled = profile && ENTITLED_PLANS.includes(profile.subscription_plan) &&
    (!profile.subscription_status || ACTIVE_STATUSES.includes(profile.subscription_status));
  const billingLine = billingLineFor(entitlement, isEntitled);

  useEffect(() => {
    if (!profile) return;
    (async () => {
      try {
        const found = await base44.entities.WalletPass.filter({ user_id: user.id, profile_id: profile.id });
        setPasses(found);
      } catch { /* ignore */ }
    })();
  }, [profile, user]);

  const downloadPkpass = (base64, filename) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: "application/vnd.apple.pkpass" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Both wallet actions stay wired but are unreachable from the UI while the
  // providers are unverified. Availability is deliberately NOT tied to billing.
  const unavailable = () => toast({
    title: "Wallet passes aren't available yet",
    description: "Apple Wallet is still in final testing. This is separate from your plan — upgrading doesn't unlock it.",
  });

  const appleWallet = async () => {
    if (!isEntitled) { unavailable(); return; }
    setBusy("apple");
    try {
      const res = await base44.functions.invoke("createAppleWalletPass", {});
      if (res.data?.setup_required) { setAppleSetup(true); unavailable(); }
      else if (res.data?.pkpass) { downloadPkpass(res.data.pkpass, res.data.filename); toast({ title: "Apple Wallet pass downloaded!" }); refreshPasses(); }
      else throw new Error(res.data?.error || "Unable to create pass");
    } catch (error) { toast({ title: error.message || "Apple Wallet pass failed", variant: "destructive" }); }
    finally { setBusy(""); }
  };

  const googleWallet = async () => {
    if (!isEntitled) { unavailable(); return; }
    setBusy("google");
    try {
      const res = await base44.functions.invoke("createGoogleWalletPass", {});
      if (res.data?.setup_required) { setGoogleSetup(true); toast({ title: "Google Wallet isn't configured yet", description: "An admin must configure and verify Google Wallet credentials.", variant: "destructive" }); }
      else if (res.data?.save_url) { window.open(res.data.save_url, "_blank"); refreshPasses(); }
      else throw new Error(res.data?.error || "Unable to create pass");
    } catch (error) { toast({ title: error.message || "Google Wallet pass failed", variant: "destructive" }); }
    finally { setBusy(""); }
  };

  const refreshPasses = async () => {
    try { const found = await base44.entities.WalletPass.filter({ user_id: user.id, profile_id: profile.id }); setPasses(found); } catch {}
  };

  const sharePage = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: profile.display_name || "My BaddieLink profile", url: canonicalUrl }); }
      catch { /* cancelled */ }
    } else {
      navigator.clipboard.writeText(canonicalUrl);
      toast({ title: "Link copied!", description: canonicalUrl });
    }
  };

  const hasPasses = passes.length > 0;

  return (
    <>
      <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/15 to-pink-500/10 border border-fuchsia-500/25">
        <h2 className="text-lg font-bold">Share my profile</h2>
        <p className="text-xs text-white/50 mt-0.5 break-all">{canonicalUrl}</p>
        <Link to={`/page/${encodeURIComponent(username)}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-fuchsia-400 underline">Open my BaddiePage ↗</Link>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <Button onClick={sharePage} className="h-12 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            <Share2 className="w-4 h-4 mr-2" /> Share
          </Button>
          <Button onClick={() => { setNearbyMode(false); setShowQr(true); }} variant="outline" className="h-12 rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
            <QrCode className="w-4 h-4 mr-2" /> QR code
          </Button>
          <Button onClick={() => { setNearbyMode(true); setShowQr(true); }} variant="outline" className="col-span-2 h-12 rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
            <Smartphone className="w-4 h-4 mr-2" /> Share phone to phone
          </Button>
        </div>
      </div>
      <div className="p-5 rounded-2xl bg-gradient-to-br from-fuchsia-600/10 to-purple-700/5 border border-white/10">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div className="min-w-0">
            <h2 className="text-lg font-bold">Your Digital Baddie Card</h2>
            <p className="text-xs text-white/50 mt-0.5 break-words">{billingLine}</p>
          </div>
          {hasPasses && isEntitled && (
            <Button onClick={refreshPasses} disabled={!!busy} variant="ghost" size="sm" className="text-white/50 hover:text-white shrink-0">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Button
              onClick={appleWallet}
              disabled
              aria-disabled="true"
              aria-describedby="wallet-apple-status"
              title="Apple Wallet is still in testing"
              className="w-full h-12 rounded-xl bg-white/10 text-white/50 border border-white/10 gap-2"
            >
              {busy === "apple" ? <Loader2 className="w-4 h-4 shrink-0 animate-spin" /> : appleSetup ? <Info className="w-4 h-4 shrink-0" /> : <Apple className="w-4 h-4 shrink-0" />}
              <span className="truncate">Apple Wallet</span>
            </Button>
            <p id="wallet-apple-status" className="text-[11px] leading-snug text-white/45 text-center sm:text-left">Coming soon — in testing</p>
          </div>

          <div className="space-y-1.5">
            <Button
              onClick={googleWallet}
              disabled
              aria-disabled="true"
              aria-describedby="wallet-google-status"
              title="Google Wallet is not configured yet"
              className="w-full h-12 rounded-xl bg-white/10 text-white/50 border border-white/10 gap-2"
            >
              {busy === "google" ? <Loader2 className="w-4 h-4 shrink-0 animate-spin" /> : googleSetup ? <Info className="w-4 h-4 shrink-0" /> : <Smartphone className="w-4 h-4 shrink-0" />}
              <span className="truncate">Google Wallet</span>
            </Button>
            <p id="wallet-google-status" className="text-[11px] leading-snug text-white/45 text-center sm:text-left">Not available yet</p>
          </div>

          <div className="space-y-1.5">
            <Button asChild variant="outline" className="w-full h-12 rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10 gap-2">
              <Link to="/order">
                <Nfc className="w-4 h-4 shrink-0" />
                <span className="truncate">Order NFC</span>
              </Link>
            </Button>
            <p className="text-[11px] leading-snug text-white/45 text-center sm:text-left">Works today</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3 space-y-1.5 text-xs text-white/50 leading-relaxed">
          <p className="font-semibold text-white/70">Wallet availability</p>
          <p>Apple Wallet passes are in final iPhone and security testing. Google Wallet is not configured yet. Neither is open to members.</p>
          <p>This is separate from your plan: upgrading does not unlock wallet passes until testing finishes. Your profile, links, QR code and NFC cards work today.</p>
        </div>
      </div>
      <ShowQRModal open={showQr} onClose={() => setShowQr(false)} username={username} displayName={profile?.display_name} nearbyMode={nearbyMode} />
    </>
  );
}