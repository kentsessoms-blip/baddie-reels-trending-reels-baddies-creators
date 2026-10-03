import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Apple, Smartphone, Share2, Nfc, RefreshCw, Loader2, Lock, Settings, QrCode } from "lucide-react";
import ShowQRModal from "@/components/ShowQRModal";
import { profileUrl } from "@/lib/profileUrl";

const ENTITLED_PLANS = ["basic", "pro", "vip"];
const ACTIVE_STATUSES = ["active", "trialing"];

export default function MemberActions({ profile, user }) {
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

  const appleWallet = async () => {
    if (!isEntitled) { toast({ title: "Upgrade to Baddie Basic or higher to unlock wallet passes", variant: "destructive" }); return; }
    setBusy("apple");
    try {
      const res = await base44.functions.invoke("createAppleWalletPass", {});
      if (res.data?.setup_required) { setAppleSetup(true); toast({ title: "Apple Wallet setup required", description: "An admin must configure Apple signing credentials.", variant: "destructive" }); }
      else if (res.data?.pkpass) { downloadPkpass(res.data.pkpass, res.data.filename); toast({ title: "Apple Wallet pass downloaded!" }); refreshPasses(); }
      else throw new Error(res.data?.error || "Unable to create pass");
    } catch (error) { toast({ title: error.message || "Apple Wallet pass failed", variant: "destructive" }); }
    finally { setBusy(""); }
  };

  const googleWallet = async () => {
    if (!isEntitled) { toast({ title: "Upgrade to Baddie Basic or higher to unlock wallet passes", variant: "destructive" }); return; }
    setBusy("google");
    try {
      const res = await base44.functions.invoke("createGoogleWalletPass", {});
      if (res.data?.setup_required) { setGoogleSetup(true); toast({ title: "Google Wallet setup required", description: "An admin must configure Google Wallet credentials.", variant: "destructive" }); }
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
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold">Your Digital Baddie Card</h2>
            <p className="text-xs text-white/50 mt-0.5">
              {isEntitled ? "Add your card to your phone's wallet" : "Upgrade to Basic ($5/mo) to unlock wallet passes"}
            </p>
          </div>
          {hasPasses && isEntitled && (
            <Button onClick={refreshPasses} disabled={!!busy} variant="ghost" size="sm" className="text-white/50 hover:text-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh
            </Button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Button onClick={appleWallet} disabled title="Apple Wallet member issuance is disabled pending test approval" className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 h-auto py-3 flex-col gap-1">
            {busy === "apple" ? <Loader2 className="w-5 h-5 animate-spin" /> : appleSetup ? <Settings className="w-5 h-5" /> : <Apple className="w-5 h-5" />}
            <span className="text-xs">Apple Wallet · Coming Soon</span>
          </Button>
          <Button onClick={googleWallet} disabled={!!busy} className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 h-auto py-3 flex-col gap-1">
            {busy === "google" ? <Loader2 className="w-5 h-5 animate-spin" /> : googleSetup ? <Settings className="w-5 h-5" /> : <Smartphone className="w-5 h-5" />}
            <span className="text-xs">{googleSetup ? "Setup Required" : "Google Wallet"}</span>
          </Button>
          <Link to="/order" className="contents">
            <Button variant="outline" className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10 h-auto py-3 flex-col gap-1 w-full">
              <Nfc className="w-5 h-5" />
              <span className="text-xs">Order NFC</span>
            </Button>
          </Link>
        </div>
        {!isEntitled && (
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-300/80">
            <Lock className="w-3.5 h-3.5" />
            <span>Wallet passes require Baddie Basic or higher. NFC cards are optional and sold separately.</span>
          </div>
        )}
      </div>
      <ShowQRModal open={showQr} onClose={() => setShowQr(false)} username={username} displayName={profile?.display_name} nearbyMode={nearbyMode} />
    </>
  );
}