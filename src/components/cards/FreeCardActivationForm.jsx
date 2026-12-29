import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import BaddieBrand from "@/components/brand/BaddieBrand";

const GENERIC_CODE_ERROR = "That code didn't work, try again or send a new one.";

const MESSAGES = {
  email_limit: "This email has already activated 3 free cards.",
  ip_limit: "Too many free cards activated from this connection today. Try again tomorrow.",
  locked: "Too many tries. Wait 15 minutes, then send a new code.",
  inactive: "This card is no longer active. Contact support if it is yours.",
  account_unavailable: "That email already has a BaddieLink sign-in. Sign in first, then scan the card again.",
};

// Free giveaway card activation: one email field, then the emailed 6-digit
// code. No PIN, no password and no payment anywhere in this path.
export default function FreeCardActivationForm({ code }) {
  const [state, setState] = useState("loading");
  const [method, setMethod] = useState("code");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    let live = true;
    base44.functions
      .invoke("getFreeCard", { code })
      .then(({ data }) => {
        if (!live) return;
        if (data?.claimed) return setState("claimed");
        if (data?.free) return setState("email");
        setState("missing");
      })
      .catch(() => live && setState("missing"));
    return () => { live = false; };
  }, [code]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendCode = async (event) => {
    event?.preventDefault?.();
    if (busy || cooldown > 0) return;
    setError("");
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("requestFreeCardCode", { code, email });
      if (data?.error) throw Object.assign(new Error(data.error), { code: data.error });
      if (data?.method === "signup") {
        // A brand-new address: the app's own sign-up code is the code in their
        // inbox. The password stays random and unshown — they set their own
        // later from the dashboard.
        const randomPassword = `${crypto.randomUUID().replace(/-/g, "")}Aa1!`;
        await base44.auth.register({ email, password: randomPassword });
      }
      setMethod(data?.method === "signup" ? "signup" : "code");
      setState("code");
      setCooldown(60);
    } catch (err) {
      const reason = err.response?.data?.error || err.code || "";
      if (reason === "already_claimed") setState("claimed");
      else if (reason === "not_found") setState("missing");
      else setError(MESSAGES[reason] || "We couldn't send that code. Check the email address and try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (event) => {
    event.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("activateFreeCard", { code, email, otp });
      if (data?.error) throw Object.assign(new Error(data.error), { code: data.error });

      if (data?.platform_code) {
        // New account: the platform verifies its own code and signs them in.
        const session = await base44.auth.verifyOtp({ email, otpCode: otp });
        base44.auth.setToken(session.access_token);
        const bound = await base44.functions.invoke("activateFreeCard", { code, email, bind: true });
        if (bound.data?.error) throw Object.assign(new Error(bound.data.error), { code: bound.data.error });
        window.location.href = "/onboarding";
        return;
      }

      setResult(data);
      setState("done");
    } catch (err) {
      const reason = err.response?.data?.error || err.code || "";
      if (reason === "already_claimed") setState("claimed");
      else if (reason === "not_found") setState("missing");
      else if (reason === "locked") setError(MESSAGES.locked);
      else if (reason === "account_unavailable") setError(MESSAGES.account_unavailable);
      else setError(MESSAGES[reason] || GENERIC_CODE_ERROR);
    } finally {
      setBusy(false);
    }
  };

  let body;
  if (state === "loading") {
    body = <div className="py-6 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  } else if (state === "missing") {
    body = (
      <div className="space-y-3 text-center">
        <p className="text-sm text-white/70">This link doesn't match a free card. Check the card and try again.</p>
        <Link to="/" className="text-sm text-fuchsia-400 hover:underline">Go to BaddieLink</Link>
      </div>
    );
  } else if (state === "claimed") {
    body = (
      <div className="space-y-3 text-center">
        <p className="text-sm text-white/70">This card has already been activated and belongs to a member.</p>
        <Link to="/" className="text-sm text-fuchsia-400 hover:underline">Go to BaddieLink</Link>
      </div>
    );
  } else if (state === "done") {
    const created = result?.status === "created";
    body = (
      <div className="space-y-4 text-center">
        <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto" />
        <p className="text-lg font-semibold">Card added to your account</p>
        <p className="text-sm text-white/60">
          {created
            ? "Finish your profile so your card opens your page."
            : "Your card now opens your profile. Nothing else on your account changed."}
        </p>
        <div className="grid gap-2">
          <Link to={created ? "/onboarding" : "/dashboard"}>
            <Button className="w-full min-h-[48px] rounded-xl">{created ? "Finish my profile" : "Go to my dashboard"}</Button>
          </Link>
        </div>
      </div>
    );
  } else if (state === "code") {
    body = (
      <form onSubmit={submitCode} className="space-y-4">
        <p className="text-sm text-white/60 text-center">
          We emailed a 6-digit code to <strong className="text-white">{email}</strong>. It expires in 10 minutes.
        </p>
        <div className="space-y-1.5">
          <label htmlFor="free-card-code" className="text-sm font-medium text-white/80">Your code</label>
          <Input
            id="free-card-code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            className="bg-white/5 border-white/10 text-center text-2xl tracking-[0.5em] font-mono"
          />
        </div>
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <Button type="submit" disabled={busy || otp.length !== 6} className="w-full min-h-[48px] rounded-xl">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Activate my card
        </Button>
        <p className="text-center text-sm text-white/50">
          <button type="button" onClick={sendCode} disabled={cooldown > 0 || busy} className="underline disabled:no-underline disabled:opacity-60">
            {cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code"}
          </button>
        </p>
        {method === "signup" && (
          <p className="text-center text-xs text-white/40">New here? This also creates your free BaddieLink account. You can set a password later from your dashboard.</p>
        )}
      </form>
    );
  } else {
    body = (
      <form onSubmit={sendCode} className="space-y-4">
        <p className="text-sm text-white/60 text-center">Enter your email and we'll send you a 6-digit code.</p>
        <div className="space-y-1.5">
          <label htmlFor="free-card-email" className="text-sm font-medium text-white/80">Email</label>
          <Input
            id="free-card-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@email.com"
            className="bg-white/5 border-white/10"
          />
        </div>
        {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        <Button type="submit" disabled={busy || !email.trim()} className="w-full min-h-[48px] rounded-xl">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />} Send my code
        </Button>
      </form>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b0b12] text-white px-5 py-10 grid place-items-center">
      <div className="w-full max-w-md space-y-5">
        <div className="flex justify-center"><BaddieBrand to="/" /></div>
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold">Activate your free card</h1>
            <p className="font-mono text-xs text-white/40">{code}</p>
          </div>
          {body}
        </div>
        <p className="text-center text-xs text-white/40"><Link to="/" className="underline">BaddieLink home</Link> · <Link to="/help" className="underline">Help</Link></p>
      </div>
    </main>
  );
}