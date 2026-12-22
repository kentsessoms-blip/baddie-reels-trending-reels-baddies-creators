import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { Check, Loader2, Upload, UserRound } from "lucide-react";
import StepIndicator from "@/components/onboarding/StepIndicator";
import ProfilePreview from "@/components/onboarding/ProfilePreview";
import QuickLinks from "@/components/onboarding/QuickLinks";
import LocationStep from "@/components/onboarding/LocationStep";
import { normalizeClaimHandle } from "@/lib/premiumDiscovery";
import { safeReturnTo } from "@/lib/authReturnTo";

export default function Onboarding() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null); const [profile, setProfile] = useState(null);
  const [step, setStep] = useState(0); const [username, setUsername] = useState(() => { try { return normalizeClaimHandle(sessionStorage.getItem("baddielink_username")); } catch { return ""; } });
  const [availability, setAvailability] = useState(null); const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ photo_url: "", bio: "" }); const [links, setLinks] = useState([]);

  useEffect(() => { (async () => { const me = await base44.auth.me(); setUser(me); const found = await base44.entities.BaddieProfile.filter({ created_by_id: me.id }); if (found[0]) navigate("/dashboard", { replace: true }); })(); }, [navigate]);
  useEffect(() => {
    setAvailability(null);
    if (!username) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke("checkUsername", { username });
        if (!cancelled) setAvailability({ ...res.data, username });
      } catch {
        if (!cancelled) setAvailability({ username, status: "unavailable", message: "Couldn't check this username. Try again." });
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [username]);
  const updateDraft = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const saveProfile = async (fields) => { const res = await base44.functions.invoke("saveProfile", { profileId: profile.id, fields }); setProfile(res.data.profile); };
  const claim = async () => { if (availability?.status !== "available" || availability?.username !== username) return; setSaving(true); try { try { sessionStorage.removeItem("baddielink_username"); } catch {} const displayName = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.full_name || username; const res = await base44.functions.invoke("createProfile", { username, display_name: displayName }); if (!res.data?.profile) throw new Error(res.data?.error || "Unable to create profile"); setProfile(res.data.profile); setStep(1); } catch (error) { toast({ title: error.message || "Unable to claim username", variant: "destructive" }); } finally { setSaving(false); } };
  const uploadPhoto = async (file) => { setSaving(true); try { const { file_url } = await base44.integrations.Core.UploadPublicFile({ file }); updateDraft("photo_url", file_url); } finally { setSaving(false); } };
  const next = async () => { setSaving(true); try { if (step === 1) await saveProfile({ photo_url: draft.photo_url }); if (step === 2) await saveProfile({ bio: draft.bio.slice(0, 2000) }); if (step === 4) await Promise.all(links.map((link, order) => base44.entities.BaddieLink.create({ profile_id: profile.id, label: link.label, url: link.url, icon: "🔗", category: "social", order })));   if (step === 5) { await saveProfile({ visibility: "public" }); base44.analytics.track({ eventName: "profile_published" }); return navigate(safeReturnTo('/dashboard')); } setStep((current) => current + 1); } catch (error) { toast({ title: "Could not save this step", variant: "destructive" }); } finally { setSaving(false); } };
  if (!user) return <div className="grid min-h-screen place-items-center bg-[#0b0b12]"><Loader2 className="animate-spin text-fuchsia-400" /></div>;
  const preview = { ...profile, ...draft, username: profile?.username || username, display_name: profile?.display_name || [user.first_name, user.last_name].filter(Boolean).join(" ") };
  return <main className="min-h-screen bg-[#0b0b12] px-4 py-8 text-white sm:py-12"><div className="mx-auto w-full max-w-lg"><div className="mb-8 text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-300"><UserRound /></div><p className="text-xs font-bold uppercase tracking-[.24em] text-fuchsia-300">BaddieLink setup</p><h1 className="mt-2 text-3xl font-bold">Make it yours.</h1></div><div className="rounded-3xl border border-white/10 bg-[#15131b] p-5 shadow-2xl shadow-black/30 sm:p-7"><StepIndicator step={step} />
    {step === 0 && <section className="space-y-5"><div><h2 className="text-xl font-bold">Claim your BaddieLink URL</h2><p className="mt-1 text-sm text-white/55">This is where people will find you.</p></div><div><Label>Username</Label><div className="mt-2 flex overflow-hidden rounded-xl border border-white/10 bg-white/5"><span className="grid place-items-center px-3 text-sm text-white/45">@</span><Input value={username} onChange={(e) => setUsername(normalizeClaimHandle(e.target.value))} className="border-0 bg-transparent" autoFocus /></div>{availability && <p className={`mt-2 text-xs ${availability.status === "available" ? "text-emerald-300" : "text-pink-300"}`}>{availability.status === "available" ? "That username is available." : availability.message || `That username is ${availability.status}.`}</p>}</div><ProfilePreview profile={preview} links={[]} /><Button onClick={claim} disabled={saving || availability?.status !== "available" || availability?.username !== username} className="w-full rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400">{saving ? <Loader2 className="animate-spin" /> : "Claim my URL"}</Button></section>}
    {step === 1 && <section className="space-y-5"><div><h2 className="text-xl font-bold">Add a profile photo</h2><p className="mt-1 text-sm text-white/55">Make your profile instantly recognizable.</p></div><ProfilePreview profile={preview} links={[]} /><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-fuchsia-300/35 px-4 py-4 text-sm text-fuchsia-100 hover:bg-white/5"><Upload className="h-4 w-4" />{saving ? "Uploading..." : "Choose photo"}<input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} /></label><Button onClick={next} disabled={saving} className="w-full rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400">Continue</Button></section>}
    {step === 2 && <section className="space-y-5"><div><h2 className="text-xl font-bold">Write your bio</h2><p className="mt-1 text-sm text-white/55">Tell people what you’re about.</p></div><div><Textarea value={draft.bio} onChange={(e) => updateDraft("bio", e.target.value)} maxLength={2000} rows={5} placeholder="Creator, business owner, icon..." className="border-white/10 bg-white/5" /><p className="mt-1 text-right text-xs text-white/35">{draft.bio.length}/2000</p></div><ProfilePreview profile={preview} links={[]} /><Button onClick={next} disabled={saving} className="w-full rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400">Continue</Button></section>}
    {step === 3 && <LocationStep onDone={next} onSkip={next} />}
    {step === 4 && <section className="space-y-5"><div><h2 className="text-xl font-bold">Add your first links</h2><p className="mt-1 text-sm text-white/55">Share your socials, storefront, or anything else.</p></div><QuickLinks links={links} onChange={setLinks} /><Button onClick={next} disabled={saving} className="w-full rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400">Continue</Button></section>}
    {step === 5 && <section className="space-y-5"><div><h2 className="text-xl font-bold">You’re ready to publish</h2><p className="mt-1 text-sm text-white/55">Your profile starts public. You can change that anytime in Profile settings.</p></div><ProfilePreview profile={preview} links={links} /><Button onClick={next} disabled={saving} className="w-full rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400">{saving ? <Loader2 className="animate-spin" /> : <><Check className="mr-2 h-4 w-4" />Publish profile</>}</Button></section>}
  </div></div></main>;
}