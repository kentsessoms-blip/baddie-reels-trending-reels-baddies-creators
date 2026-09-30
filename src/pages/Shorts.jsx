import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import ShortsFeed from "@/components/shorts/ShortsFeed";
import ShortsGateNotice from "@/components/shorts/ShortsGateNotice";
import { shortsCall } from "@/lib/shorts";

// /shorts — access is decided by the backend before anything renders, so a
// restricted account never sees a feed it can't use.
export default function Shorts() {
  const [access, setAccess] = useState(null);
  const [viewer, setViewer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setViewer(me);
      } catch {
        setViewer(null);
      }
      try {
        setAccess(await shortsCall("getShortsAccess", {}));
      } catch {
        setAccess({ entitlement: { allowed: false, reason: "not_signed_in" }, mux: { configured: false }, blocking_reasons: [] });
      }
      setLoading(false);
    })();
  }, []);

  if (viewer === null && !loading) {
    return (
      <div className="min-h-[100dvh] bg-black">
        <ShortsGateNotice access={{ entitlement: { reason: "not_signed_in" }, blocking_reasons: [] }} loading={false} />
      </div>
    );
  }

  if (access?.entitlement?.allowed) return <ShortsFeed access={access} />;

  return (
    <div className="min-h-[100dvh] bg-black">
      <ShortsGateNotice access={access} loading={loading} />
    </div>
  );
}