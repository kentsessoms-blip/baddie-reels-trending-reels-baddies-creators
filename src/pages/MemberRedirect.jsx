import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

// Public canonical member-QR redirect: /m/:token -> the member's primary
// profile (privacy-gated). Carries no member number or owner info.
export default function MemberRedirect() {
  const { token } = useParams();
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    (async () => {
      try {
        const res = await base44.functions.invoke("resolveMemberQR", { token });
        if (res.data?.profile_url) { window.location.href = res.data.profile_url; return; }
        setState({ status: 'error', error: res.data?.error || 'not_found' });
      } catch (e) {
        setState({ status: 'error', error: e.response?.data?.error || 'not_found' });
      }
    })();
  }, [token]);

  if (state.status === 'loading') return (
    <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white">
      <div className="text-center"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400 mx-auto" /><p className="text-white/70 text-sm mt-3">Opening BaddieLink…</p></div>
    </div>
  );

  const unavailable = state.error === 'profile_unavailable';
  const notFound = state.error === 'not_found';
  return (
    <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white text-center px-6">
      <div>
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black text-2xl mx-auto">B</div>
        <h1 className="mt-4 text-xl font-bold">{unavailable ? 'Baddie Profile unavailable' : notFound ? "This isn't a BaddieLink link" : "This link isn't active"}</h1>
        <p className="text-white/70 mt-2 text-sm max-w-xs">
          {unavailable ? "This Baddie Profile is currently unavailable." : notFound ? "This link doesn't match a BaddieLink member." : "This member link is paused or no longer in use."}
        </p>
        <a href="/" className="inline-block mt-6 text-sm text-fuchsia-400 hover:underline">Go to BaddieLink</a>
      </div>
    </div>
  );
}