import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "@/components/ui/image";
import { Loader2, Nfc, Check, Upload } from "lucide-react";
import FreeCardActivationForm from "@/components/cards/FreeCardActivationForm";

// The activation page behind /t/<code> and /d/<code>. It resolves the card
// server-side, shows it as Device <card ID>, and walks the member through three
// steps: Account, Profile, Activate. A claimed card opens its member's profile,
// and an unknown code says so plainly instead of returning a 404.
const STEPS = ["Account", "Profile", "Activate"];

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
  const [profiles, setProfiles] = useState(null);
  const [profileId, setProfileId] = useState("");
  const [form, setForm] = useState({ username: "", display_name: "", photo_url: "" });
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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
        if (data?.activation_required) { setResolved({ status: "flow", mode: "preassigned", cardCode: data.card_code || code }); return; }
        if (data?.unclaimed) { setResolved({ status: "flow", mode: "secret", cardCode: data.card_code || code }); return; }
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

  useEffect(() => {
    if (!user) { setProfiles(null); setProfileId(""); return; }
    base44.entities.BaddieProfile.filter({ created_by_id: user.id })
      .then((rows) => {
        setProfiles(rows);
        setProfileId((current) => current || rows[0]?.id || "");
      })
      .catch(() => setProfiles([]));
  }, [user]);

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

  const createProfile = async (e) => {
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
      const rows = await base44.entities.BaddieProfile.filter({ created_by_id: user.id });
      setProfiles(rows);
      setProfileId(profile.id);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Unable to create your profile.");
    } finally {
      setBusy(false);
    }
  };

  const finish = (username) => {
    window.location.href = username ? `/profile/${username}` : "/dashboard";
  };

  const activate = async (e) => {
    e?.preventDefault();
    setError(""); setBusy(true);
    try {
      const chosen = (profiles || []).find((p) => p.id === profileId);
      if (resolved.mode === "preassigned") {
        const { data } = await base44.functions.invoke("activateNfcCard", { card_code: cardCode });
        finish(data?.card?.assigned_username || data?.username || chosen?.username);
        return;
      }
      // The slip carries two values. Only the private code is a credential; the
      // card ID is public and can never activate a card.
      if (/^BL\d{5,}$/.test(pin.toUpperCase().replace(/[\s-]/g, ""))) {
        setError("That's the card ID. Enter the private activation code from your slip.");
        return;
      }
      const { data } = await base44.functions.invoke("claimCard", { card_code: cardCode, pin, profile_id: profileId });
      if (data?.error) throw new Error(data.error);
      finish(data?.username || chosen?.username);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "That code didn't work.");
    } finally {
      setBusy(false);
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

  const currentProfile = (profiles || []).find((p) => p.id === profileId) || null;

  return (
    <Shell cardCode={cardCode}>
      <div>
        <h1 className="text-center text-2xl font-bold">Activate your BaddieLink</h1>
        <ol className="mt-4 flex items-center justify-center gap-2 text-[11px]">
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

      {step === 1 && (
        <div className="space-y-3">
          {user ? (
            <>
              <p className="text-sm text-white/60">Signed in as <span className="text-white">{user.email}</span>.</p>
              <Button className="w-full min-h-[48px] rounded-xl" onClick={() => setStep(2)}>Continue</Button>
            </>
          ) : (
            <>
              <p className="text-sm text-white/60">Create a free account and verify your email, or sign in to the account that will own this card.</p>
              <Link to={`/register?returnTo=${encodeURIComponent(returnTo)}`}>
                <Button className="w-full min-h-[48px] rounded-xl">Create a free account</Button>
              </Link>
              <Link to={`/login?returnTo=${encodeURIComponent(returnTo)}`}>
                <Button variant="outline" className="w-full min-h-[48px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">Sign in</Button>
              </Link>
            </>
          )}
        </div>
      )}

      {step === 2 && (
        profiles === null ? (
          <div className="py-6 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
        ) : profiles.length === 0 ? (
          <form onSubmit={createProfile} className="space-y-3">
            <p className="text-sm text-white/60">Choose the username this card will open.</p>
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
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save and continue
            </Button>
          </form>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-white/60">This card will open your profile.</p>
            <select value={profileId} onChange={(e) => setProfileId(e.target.value)}
              className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm">
              {profiles.map((p) => <option key={p.id} value={p.id} className="bg-[#1a1a24]">@{p.username}</option>)}
            </select>
            <Button className="w-full min-h-[48px] rounded-xl" onClick={() => setStep(3)}>Continue</Button>
          </div>
        )
      )}

      {step === 3 && (
        resolved.mode === "preassigned" ? (
          <div className="space-y-3">
            <p className="text-sm text-white/60">This card is already reserved for your account. Activate it to make it live.</p>
            <Button className="w-full min-h-[48px] rounded-xl" onClick={activate} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Activate this card
            </Button>
          </div>
        ) : (
          <form onSubmit={activate} className="space-y-3">
            <p className="text-sm text-white/60">Enter the private activation code from your slip. It is not printed on the card.</p>
            <div className="space-y-1.5">
              <Label htmlFor="activation-code">Activation code</Label>
              <Input id="activation-code" value={pin} onChange={(e) => setPin(e.target.value.toUpperCase())}
                placeholder="K7M2-9PXR" autoComplete="off" autoCapitalize="characters" spellCheck={false}
                className="bg-white/5 border-white/10 font-mono tracking-[0.2em]" />
            </div>
            <Button type="submit" disabled={busy || !pin.trim()} className="w-full min-h-[48px] rounded-xl">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Activate card
            </Button>
          </form>
        )
      )}

      {currentProfile && step > 1 && (
        <p className="text-center text-[11px] text-white/40">Profile @{currentProfile.username}</p>
      )}
    </Shell>
  );
}