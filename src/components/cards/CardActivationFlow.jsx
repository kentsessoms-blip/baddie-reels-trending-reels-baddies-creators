import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "@/components/ui/image";
import { Loader2, Nfc, Check, Upload, Copy, ArrowRight } from "lucide-react";
import FreeCardActivationForm from "@/components/cards/FreeCardActivationForm";

// The activation page behind /t/<code>. One screen, one field: a phone number
// activates the card. No account, password or email verification stands between
// the tap and an active card. Profile setup comes after, and is skippable.
const STEPS = ["Activate", "Profile"];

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

const Shell = ({ children, cardCode }) => (
  <main className="min-h-screen bg-[#0b0b12] text-white px-5 py-10 grid place-items-center">
    <div className="w-full max-w-md space-y-5">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center mx-auto">
            <Nfc className="w-6 h-6" />
          </div>
          {cardCode && <p className="mt-3 font-mono text-xs text-white/40">Device {cardCode}</p>}
        </div>
        {children}
      </div>
      <p className="text-center text-xs text-white/40">
        <Link to="/" className="underline">BaddieLink home</Link> · <Link to="/help" className="underline">Help</Link>
      </p>
    </div>
  </main>
);

export default function CardActivationFlow({ code, path = "t" }) {
  const { user, isLoadingAuth } = useAuth();
  const [resolved, setResolved] = useState({ status: "loading" });
  const [step, setStep] = useState(1);
  const [dial, setDial] = useState("+1");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [slip, setSlip] = useState("");
  const [showSlip, setShowSlip] = useState(false);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({ username: "", display_name: "", photo_url: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const cardCode = resolved.cardCode || code;
  const returnTo = `/${path}/${code}`;

  useEffect(() => {
    let active = true;
    base44.functions
      .invoke("resolveCardTap", { code, source: "nfc", referrer: document.referrer || "" })
      .then(({ data }) => {
        if (!active) return;
        if (data?.profile_url) { window.location.href = data.profile_url; return; }
        if (data?.setup_url) { window.location.href = data.setup_url; return; }
        if (data?.unclaimed && data?.activation === "free") { setResolved({ status: "free" }); return; }
        // Already active from a phone number, with no account behind it yet:
        // show the confirmation again rather than sending them to a sign-in wall.
        if (data?.contact_active) {
          setResolved({ status: "flow", mode: "contact", cardCode: data.card_code || code });
          setResult({ card_url: data.card_url });
          setStep(2);
          return;
        }
        if (data?.activation_required) { setResolved({ status: "flow", mode: "preassigned", cardCode: data.card_code || code }); return; }
        if (data?.unclaimed) { setResolved({ status: "flow", mode: "contact", cardCode: data.card_code || code }); return; }
        setResolved({ status: "error", message: "This isn't a BaddieLink card" });
      })
      .catch((e) => {
        if (!active) return;
        const reason = e.response?.data?.error;
        setResolved({
          status: "error",
          message: reason === "profile_unavailable"
            ? "This Baddie Profile is currently unavailable."
            : reason === "inactive"
              ? "This card isn't active yet."
              : "This isn't a BaddieLink card",
        });
      });
    return () => { active = false; };
  }, [code]);

  const uploadPhoto = async (file) => {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setForm((f) => ({ ...f, photo_url: file_url }));
    } catch {
      setError("Unable to upload that photo.");
    } finally {
      setBusy(false);
    }
  };

  const activate = async (e) => {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7) { setError("Enter your phone number."); return; }
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("activateCardByContact", {
        card_code: cardCode,
        phone: `${dial}${digits}`,
        email: email.trim(),
        slip_code: showSlip ? slip : "",
      });
      if (data?.error) throw new Error(data.error);
      setResult(data);
      setStep(2);
    } catch (err) {
      const payload = err.response?.data || {};
      if (payload.code_required) {
        setShowSlip(true);
        setError("Enter the activation code from your slip.");
        return;
      }
      setError(payload.error || err.message || "Unable to activate this card.");
    } finally {
      setBusy(false);
    }
  };

  const activatePreassigned = async () => {
    setError(""); setBusy(true);
    try {
      const { data } = await base44.functions.invoke("activateNfcCard", { card_code: cardCode });
      window.location.href = data?.card?.assigned_username ? `/profile/${data.card.assigned_username}` : "/dashboard";
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Unable to activate this card.");
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const username = form.username.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
      if (username.length < 2) throw new Error("Choose a username of at least 2 characters.");
      const { data } = await base44.functions.invoke("createProfile", {
        username,
        display_name: form.display_name.trim() || username,
      });
      const profile = data?.profile;
      if (!profile) throw new Error(data?.error || "Unable to create your profile.");
      if (form.photo_url) {
        await base44.functions.invoke("saveProfile", { profileId: profile.id, fields: { photo_url: form.photo_url } });
      }
      await base44.functions.invoke("activateCardByContact", { card_code: cardCode, profile_id: profile.id });
      window.location.href = `/profile/${profile.username}`;
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Unable to create your profile.");
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(result.card_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy the link above.");
    }
  };

  if (resolved.status === "loading" || (resolved.status === "flow" && isLoadingAuth)) {
    return <Shell><div className="py-6 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div></Shell>;
  }

  if (resolved.status === "free") return <FreeCardActivationForm code={code} />;

  if (resolved.status === "error") {
    return (
      <Shell>
        <h1 className="text-center text-xl font-bold">{resolved.message}</h1>
        <p className="text-center text-sm text-white/60">
          {resolved.message === "This isn't a BaddieLink card"
            ? "This link doesn't match a BaddieLink card. Each card has its own unique link, printed on the packaging."
            : "If this card is yours, manage it from My Cards."}
        </p>
        <Link to="/register-card"><Button className="w-full min-h-[48px] rounded-xl">Activate a card</Button></Link>
      </Shell>
    );
  }

  return (
    <Shell cardCode={cardCode}>
      <div>
        <h1 className="text-center text-2xl font-bold">Activate your BaddieLink</h1>
        <ol className="mt-4 flex items-center justify-center gap-3 text-[11px]">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = step > n;
            const active = step === n;
            return (
              <li key={label} className={`flex items-center gap-1.5 ${active ? "text-fuchsia-300" : done ? "text-emerald-300" : "text-white/40"}`}>
                <span className={`grid h-5 w-5 place-items-center rounded-full border text-[10px] ${active ? "border-fuchsia-400" : done ? "border-emerald-400" : "border-white/20"}`}>
                  {done ? <Check className="h-3 w-3" /> : n}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
      </div>

      {error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      {step === 1 && (resolved.mode === "preassigned" ? (
        user ? (
          <div className="space-y-3">
            <p className="text-sm text-white/60">This card is already reserved for your account. Activate it to make it live.</p>
            <Button className="w-full min-h-[48px] rounded-xl" onClick={activatePreassigned} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Activate this card
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-white/60">This card is reserved for an existing account. Sign in to activate it.</p>
            <Link to={`/login?returnTo=${encodeURIComponent(returnTo)}`}>
              <Button className="w-full min-h-[48px] rounded-xl">Sign in</Button>
            </Link>
          </div>
        )
      ) : (
        <form onSubmit={activate} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="activation-phone">Phone number</Label>
            <div className="flex gap-2">
              <select value={dial} onChange={(e) => setDial(e.target.value)} aria-label="Country code"
                className="w-[112px] shrink-0 rounded-xl bg-white/5 border border-white/10 px-2 py-2.5 text-sm">
                {DIAL_CODES.map(([value, label]) => <option key={value} value={value} className="bg-[#1a1a24]">{label}</option>)}
              </select>
              <Input id="activation-phone" type="tel" inputMode="tel" autoComplete="tel" value={phone}
                onChange={(e) => setPhone(e.target.value)} placeholder="555 123 4567"
                className="bg-white/5 border-white/10" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="activation-email">Email <span className="text-white/40">(optional)</span></Label>
            <Input id="activation-email" type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com"
              className="bg-white/5 border-white/10" />
          </div>

          {showSlip && (
            <div className="space-y-1.5">
              <Label htmlFor="activation-code">Activation code</Label>
              <Input id="activation-code" value={slip} onChange={(e) => setSlip(e.target.value.toUpperCase())}
                placeholder="K7M2-9PXR" autoComplete="off" autoCapitalize="characters" spellCheck={false}
                className="bg-white/5 border-white/10 font-mono tracking-[0.2em]" />
            </div>
          )}

          <Button type="submit" disabled={busy} className="w-full min-h-[52px] rounded-xl text-base">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Activate my card
          </Button>

          {!showSlip && (
            <button type="button" onClick={() => setShowSlip(true)} className="block w-full text-center text-xs text-white/50 underline">
              I have an activation code
            </button>
          )}
        </form>
      ))}

      {step === 2 && result && (
        <div className="space-y-3">
          <div className="text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-xl font-bold">Your card is active</h2>
            <p className="mt-1 text-sm text-white/60">Tap or scan it any time to open your BaddieLink.</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">Your card link</p>
            <a href={result.card_url} className="mt-1 block break-all text-sm text-fuchsia-300 underline">{result.card_url}</a>
            <button type="button" onClick={copyLink} className="mt-2 inline-flex items-center gap-1.5 text-xs text-white/60">
              <Copy className="h-3.5 w-3.5" /> {copied ? "Copied" : "Copy link"}
            </button>
          </div>

          {result.profile_url ? (
            <a href={result.profile_url}>
              <Button className="w-full min-h-[48px] rounded-xl">View my profile</Button>
            </a>
          ) : (
            <Button onClick={() => setStep(3)} className="w-full min-h-[48px] rounded-xl">
              Set up my profile <ArrowRight className="h-4 w-4" />
            </Button>
          )}

          <button type="button" onClick={() => { window.location.href = "/"; }} className="block w-full text-center text-xs text-white/50 underline">
            Do this later
          </button>
        </div>
      )}

      {step === 3 && (user ? (
        <form onSubmit={saveProfile} className="space-y-3">
          <p className="text-sm text-white/60">Choose the username your card will open. You can change it later.</p>
          <div className="space-y-1.5">
            <Label htmlFor="activation-username">Username</Label>
            <Input id="activation-username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="yourname" className="bg-white/5 border-white/10" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="activation-name">Display name</Label>
            <Input id="activation-name" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })}
              placeholder="Your name" className="bg-white/5 border-white/10" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="activation-photo">Photo (optional)</Label>
            <div className="flex items-center gap-3">
              {form.photo_url
                ? <Image src={form.photo_url} alt="" className="h-11 w-11 rounded-full object-cover" fittingType="fill" />
                : <div className="h-11 w-11 rounded-full bg-white/10" />}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs text-white/70">
                <Upload className="h-3.5 w-3.5" /> Upload photo
                <input id="activation-photo" type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
              </label>
            </div>
          </div>
          <Button type="submit" disabled={busy} className="w-full min-h-[48px] rounded-xl">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save my profile
          </Button>
          <button type="button" onClick={() => { window.location.href = "/"; }} className="block w-full text-center text-xs text-white/50 underline">
            Skip for now
          </button>
        </form>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-white/60">
            Your card is active. Add your username, name and photo from a free account — your card stays active either way.
          </p>
          <Link to={`/register?returnTo=${encodeURIComponent(returnTo)}`}>
            <Button className="w-full min-h-[48px] rounded-xl">Create a free account</Button>
          </Link>
          <Link to={`/login?returnTo=${encodeURIComponent(returnTo)}`}>
            <Button variant="outline" className="w-full min-h-[48px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">Sign in</Button>
          </Link>
          <button type="button" onClick={() => { window.location.href = "/"; }} className="block w-full text-center text-xs text-white/50 underline">
            Skip for now
          </button>
        </div>
      ))}
    </Shell>
  );
}