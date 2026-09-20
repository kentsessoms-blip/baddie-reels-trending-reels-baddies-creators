import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, ArrowRight } from "lucide-react";

export default function OrderSuccess() {
  const [params] = useSearchParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        const found = await base44.entities.BaddieProfile.filter({ created_by_id: me.id });
        if (found[0]) setProfile(found[0]);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white grid place-items-center px-6">
      <div className="w-full max-w-md text-center">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center mx-auto ring-4 ring-fuchsia-500/20">
          <CheckCircle2 className="w-10 h-10 text-white" />
        </div>
        <h1 className="mt-6 text-3xl font-black">Order confirmed! 🎉</h1>
        <p className="mt-3 text-white/60">
          Your Baddie.Card is heading into production. We'll ship it pre-programmed to your profile URL.
          You'll get a tracking email once it ships.
        </p>

        {loading ? (
          <Loader2 className="w-6 h-6 animate-spin mx-auto mt-6 text-fuchsia-400" />
        ) : profile ? (
          <div className="mt-8 space-y-3">
            <Link to={`/u/${profile.username}`}>
              <Button className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
                View my profile <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="outline" className="w-full rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
                Go to dashboard
              </Button>
            </Link>
          </div>
        ) : (
          <Link to="/dashboard" className="inline-block mt-8">
            <Button className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">Go to dashboard</Button>
          </Link>
        )}

        <p className="mt-6 text-xs text-white/30">Order ref: {params.get("session_id")?.slice(0, 20) || "—"}</p>
      </div>
    </div>
  );
}