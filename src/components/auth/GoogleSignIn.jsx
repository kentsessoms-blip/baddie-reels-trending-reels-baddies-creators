import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import GoogleIcon from "@/components/GoogleIcon";
import { GOOGLE_SIGNIN_ENABLED } from "@/lib/authProviders";
import { Loader2 } from "lucide-react";

// Renders nothing until GOOGLE_SIGNIN_ENABLED is turned on in
// src/lib/authProviders.js. See that file for the exact enable conditions —
// it must only ever run on the owner's custom Google OAuth credentials.
export default function GoogleSignIn({ returnTo = "/dashboard" }) {
  const [busy, setBusy] = useState(false);
  if (!GOOGLE_SIGNIN_ENABLED) return null;

  const signIn = async () => {
    setBusy(true);
    try {
      // Redirects to Google, then back to returnTo. Uses whichever Google
      // OAuth the app's Authentication settings provide — it must be the
      // owner's custom credentials, never Base44's default.
      await base44.auth.loginWithProvider("google", returnTo);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-social">
      <Button type="button" variant="outline" className="w-full h-12 font-medium" onClick={signIn} disabled={busy}>
        {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" aria-hidden="true" /> : <GoogleIcon className="w-5 h-5 mr-2" />}
        Continue with Google
      </Button>
      <div className="auth-divider"><span>or</span></div>
    </div>
  );
}