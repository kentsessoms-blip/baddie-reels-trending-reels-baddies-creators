import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

// Step one of activation: a phone number, then the 6 digit code texted to it.
// Nothing activates until that code comes back correct. If the SMS provider is
// not configured or the send fails, the card stays inactive and the member is
// offered the slip code instead.
const DIAL_CODES = [
  ["+1", "US +1"],
  ["+44", "UK +44"],
  ["+33", "FR +33"],
  ["+49", "DE +49"],
  ["+34", "ES +34"],
  ["+39", "IT +39"],
  ["+55", "BR +55"],
  ["+52", "MX +52"],
  ["+61", "AU +61"],
  ["+234", "NG +234"],
  ["+254", "KE +254"],
  ["+27", "ZA +27"],
  ["+91", "IN +91"],
  ["+81", "JP +81"],
  ["+86", "CN +86"],
  ["+971", "AE +971"],
  ["+509", "HT +509"],
  ["+1876", "JM +1876"],
];

const CONSENT_LINE = "We'll text you a 6 digit code to verify your number. Message and data rates may apply.";

export default function CardPhoneVerify({ cardCode, onActivated }) {
  const [stage, setStage] = useState("phone");
  const [dial, setDial] = useState("+1");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [slip, setSlip] = useState("");
  const [slipRequired, setSlipRequired] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const digits = phone.replace(/\D/g, "");
  const fullPhone = `${dial}${digits}`;

  const sendCode = async (e) => {
    e?.preventDefault?.();
    setError("");
    if (digits.length < 7) { setError("Enter your phone number."); return; }
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("sendCardPhoneCode", {
        card_code: cardCode,
        phone: fullPhone,
        consent: true,
      });
      setSlipRequired(Boolean(data?.slip_required));
      setOtp("");
      setStage("code");
    } catch (err) {
      const payload = err.response?.data || {};
      if (payload.unavailable) { setStage("unavailable"); return; }
      setError(payload.error || err.message || "We could not send that code.");
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setError("");
    if (otp.replace(/\D/g, "").length !== 6) { setError("Enter the 6 digit code from the text."); return; }
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("verifyCardPhoneCode", {
        card_code: cardCode,
        phone: fullPhone,
        code: otp,
        slip_code: slip,
      });
      if (data?.error) throw new Error(data.error);
      onActivated(data);
    } catch (err) {
      const payload = err.response?.data || {};
      if (payload.code_required) {
        setSlipRequired(true);
        setError("Enter the activation code from your slip.");
        return;
      }
      if (payload.no_code) { setSlipRequired(false); setStage("phone"); }
      setError(payload.error || err.message || "Unable to verify that code.");
    } finally {
      setBusy(false);
    }
  };

  const activateWithSlip = async (e) => {
    e.preventDefault();
    setError("");
    if (!slip.trim()) { setError("Enter the activation code from your slip."); return; }
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("activateCardByContact", {
        card_code: cardCode,
        phone: fullPhone,
        slip_code: slip,
      });
      if (data?.error) throw new Error(data.error);
      onActivated(data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Unable to activate this card.");
    } finally {
      setBusy(false);
    }
  };

  if (stage === "unavailable") {
    return (
      <form onSubmit={activateWithSlip} className="space-y-3">
        <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3">
          <p className="text-sm font-semibold text-amber-200">Text verification is temporarily unavailable</p>
          <p className="mt-1 text-xs text-amber-100/80">
            Your card is still inactive. Use the activation code printed on your slip, or contact support and we'll
            activate it for you.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="fallback-slip">Activation code from your slip</Label>
          <Input
            id="fallback-slip"
            value={slip}
            onChange={(e) => setSlip(e.target.value.toUpperCase())}
            placeholder="K7M2-9PXR"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="bg-white/5 border-white/10 font-mono tracking-[0.2em]"
          />
        </div>

        <Button type="submit" disabled={busy} className="w-full min-h-[52px] rounded-xl text-base">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Activate with my slip code
        </Button>

        <div className="flex items-center justify-between text-xs">
          <button type="button" onClick={() => { setError(""); setStage("phone"); }} className="text-white/50 underline">
            Try the text again
          </button>
          <Link to="/help" className="text-fuchsia-300 underline">Contact support</Link>
        </div>
      </form>
    );
  }

  if (stage === "code") {
    return (
      <form onSubmit={verify} className="space-y-3">
        <p className="text-sm text-white/60">
          Enter the 6 digit code we texted to <span className="text-white">{fullPhone}</span>.
        </p>
        <Input
          aria-label="6 digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
          placeholder="000000"
          className="bg-white/5 border-white/10 text-center text-2xl font-mono tracking-[0.5em]"
        />

        {slipRequired && (
          <div className="space-y-1.5">
            <Label htmlFor="activation-code">Activation code from your slip</Label>
            <Input
              id="activation-code"
              value={slip}
              onChange={(e) => setSlip(e.target.value.toUpperCase())}
              placeholder="K7M2-9PXR"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              className="bg-white/5 border-white/10 font-mono tracking-[0.2em]"
            />
            <p className="text-[11px] text-white/40">This card was mailed out, so it also needs the code from its slip.</p>
          </div>
        )}

        <Button type="submit" disabled={busy} className="w-full min-h-[52px] rounded-xl text-base">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Verify and activate
        </Button>

        <div className="flex items-center justify-between text-xs">
          <button type="button" onClick={sendCode} disabled={busy} className="text-white/60 underline">
            Resend code
          </button>
          <button type="button" onClick={() => { setError(""); setStage("phone"); }} className="text-white/50 underline">
            Use a different number
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={sendCode} className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="activation-phone">Phone number</Label>
        <div className="flex gap-2">
          <select
            value={dial}
            onChange={(e) => setDial(e.target.value)}
            aria-label="Country code"
            className="w-[112px] shrink-0 rounded-xl bg-white/5 border border-white/10 px-2 py-2.5 text-sm"
          >
            {DIAL_CODES.map(([value, label]) => (
              <option key={value} value={value} className="bg-[#1a1a24]">{label}</option>
            ))}
          </select>
          <Input
            id="activation-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="555 123 4567"
            className="bg-white/5 border-white/10"
          />
        </div>
      </div>

      <p className="text-xs leading-relaxed text-white/50">{CONSENT_LINE}</p>

      <Button type="submit" disabled={busy} className="w-full min-h-[52px] rounded-xl text-base">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Send my code
      </Button>
    </form>
  );
}