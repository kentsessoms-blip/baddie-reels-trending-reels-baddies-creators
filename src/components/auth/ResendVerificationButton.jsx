import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

const COOLDOWN_SECONDS = 60;

// Resend a sign-up verification code, with a 60 second cooldown between sends.
export default function ResendVerificationButton({ email, onError }) {
  const [seconds, setSeconds] = useState(0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const resend = async () => {
    if (seconds > 0 || sending) return;
    setSending(true);
    try {
      await base44.auth.resendOtp(email);
      setSeconds(COOLDOWN_SECONDS);
      toast({ title: "Code sent", description: "Check your email for the new code." });
    } catch (err) {
      onError?.(err?.message || "Failed to resend code");
      setSeconds(COOLDOWN_SECONDS);
    } finally {
      setSending(false);
    }
  };

  return (
    <p className="text-center text-sm text-muted-foreground">
      Didn’t get it?{" "}
      <button
        type="button"
        onClick={resend}
        disabled={seconds > 0 || sending}
        className="font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60"
      >
        {seconds > 0 ? `Resend in ${seconds}s` : "Resend"}
      </button>
    </p>
  );
}