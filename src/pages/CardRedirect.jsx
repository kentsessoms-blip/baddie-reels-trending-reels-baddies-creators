import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import ClaimBaddieLink from '@/components/ClaimBaddieLink';

export default function CardRedirect() {
  const { code } = useParams();
  const [error, setError] = useState(null);
  const [unclaimed, setUnclaimed] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const source = new URLSearchParams(window.location.search).get("source") === "qr" ? "qr" : "nfc";
        const res = await base44.functions.invoke("resolveCardTap", {
          code,
          source,
          referrer: document.referrer || "",
        });
        if (res.data?.profile_url) {
          window.location.href = res.data.profile_url;
          return;
        }
        if (res.data?.unclaimed) { setUnclaimed(true); return; }
        setError(res.data?.error || "not_found");
      } catch (e) {
        setError("not_found");
      }
    })();
  }, [code]);

  if (unclaimed) return <ClaimBaddieLink code={code} />;
  if (error) {
    const unavailable = error === "profile_unavailable";
    return (
      <div className="min-h-screen grid place-items-center bg-[#14141c] text-white text-center px-6">
        <div>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black text-2xl mx-auto">B</div>
          <h1 className="mt-4 text-xl font-bold">{unavailable ? "Profile not available" : "This card isn't active yet"}</h1>
          <p className="text-white/75 mt-2 text-sm max-w-xs">{unavailable ? "The owner's profile is currently private or paused, so it can't be opened from this card." : "The BaddieLink card you tapped hasn't been activated. If it's yours, activate it from your dashboard."}</p>
          <a href="/" className="inline-block mt-6 text-sm text-fuchsia-400 hover:underline">Go to BaddieLink</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[#14141c] text-white">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-fuchsia-400 mx-auto" />
        <p className="text-white/70 text-sm mt-3">Opening BaddieLink profile…</p>
      </div>
    </div>
  );
}