import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Upload, ArrowRight, Check, CreditCard, Sparkles } from "lucide-react";
import { CARD_DESIGNS, CARD_PRICE, PRO_PRICE } from "@/lib/profileTheme";

export default function Order() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [design, setDesign] = useState("classic-black");
  const [handle, setHandle] = useState("");
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState("");
  const [addPro, setAddPro] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        setName(me.full_name || "");
        const found = await base44.entities.BaddieProfile.filter({ created_by_id: me.id });
        if (found[0]) {
          setProfile(found[0]);
          setHandle(found[0].username);
        }
      } catch (e) {
        // ProtectedRoute handles
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const uploadPhoto = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setPhoto(file_url);
    } catch (e) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const ensureProfile = async () => {
    if (profile) return profile;
    const username = handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!username) throw new Error("Pick a handle first");
    const existing = await base44.entities.BaddieProfile.filter({ username });
    if (existing.length) throw new Error("That handle is taken");
    const created = await base44.entities.BaddieProfile.create({
      username,
      display_name: name || username,
      theme_color: "#ec4899",
      theme_preset: "baddie",
      background_type: "gradient",
      gradient: "linear-gradient(160deg,#ec4899,#8b5cf6)",
      button_style: "solid",
      font: "poppins",
      layout_mode: "stack",
      animation: "fade",
      dark_mode: true,
    });
    setProfile(created);
    return created;
  };

  const checkout = async () => {
    setCheckingOut(true);
    try {
      const p = await ensureProfile();
      const origin = window.location.origin;
      const metadata = {
        type: "card_order",
        customer_name: name,
        handle: p.username,
        email: user.email,
        user_id: user.id,
        profile_id: p.id,
        card_design: design,
        photo_url: photo,
        nfc_url: `${origin}/u/${p.username}`,
        is_pro: addPro ? "true" : "false",
      };
      const res = await base44.functions.invoke("createCheckoutSession", {
        mode: "card",
        origin,
        email: user.email,
        metadata,
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        toast({ title: res.data?.error || "Checkout failed", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: e.message || "Checkout failed", variant: "destructive" });
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400" /></div>;
  }

  const total = CARD_PRICE + (addPro ? PRO_PRICE : 0);

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white">
      <header className="border-b border-white/5 sticky top-0 z-20 bg-[#0b0b12]/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black">B</div>
            <span className="font-semibold">Baddie<span className="text-fuchsia-400">.Card</span></span>
          </Link>
          <Link to="/dashboard" className="text-sm text-white/60 hover:text-white">← Dashboard</Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 py-8 grid lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Order your Baddie.Card</h1>
            <p className="text-white/50 text-sm mt-1">One-time $35. Ships pre-programmed to your profile.</p>
          </div>

          {/* Card design */}
          <div>
            <Label className="text-white/70 mb-2 block">1. Pick your card design</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CARD_DESIGNS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDesign(d.id)}
                  className={`relative p-3 rounded-xl border text-left transition ${
                    design === d.id ? "border-fuchsia-500 ring-2 ring-fuchsia-500/40" : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="h-16 rounded-lg mb-2 grid place-items-center" style={{ background: d.bg }}>
                    <span className="font-black text-lg" style={{ color: d.accent }}>B</span>
                  </div>
                  <p className="text-xs font-semibold">{d.label}</p>
                  <p className="text-[10px] text-white/40">{d.desc}</p>
                  {design === d.id && <Check className="absolute top-2 right-2 w-4 h-4 text-fuchsia-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="space-y-3">
            <div>
              <Label className="text-white/70 mb-1.5 block">2. Your name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" className="bg-white/5 border-white/10" />
            </div>
            <div>
              <Label className="text-white/70 mb-1.5 block">3. Your handle {!profile && <span className="text-fuchsia-400 text-xs">(creates your profile)</span>}</Label>
              <div className="flex items-center">
                <span className="px-3 py-2 rounded-l-lg bg-white/5 border border-r-0 border-white/10 text-white/40 text-sm">baddie.card/u/</span>
                <Input
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="yourname"
                  className="rounded-l-none bg-white/5 border-white/10"
                  disabled={!!profile}
                />
              </div>
            </div>
            <div>
              <Label className="text-white/70 mb-1.5 block">4. Card photo / logo (optional)</Label>
              <label className="flex items-center justify-center gap-2 py-6 rounded-xl border-2 border-dashed border-white/15 cursor-pointer hover:border-fuchsia-500/50 transition">
                <span className="text-sm text-white/60 flex items-center gap-2">
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {photo ? "Change photo" : "Upload photo"}
                </span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(e.target.files[0])} />
              </label>
            </div>
          </div>

          {/* Pro toggle */}
          <div className={`p-4 rounded-2xl border transition ${addPro ? "border-fuchsia-500/50 bg-fuchsia-500/10" : "border-white/10 bg-white/5"}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-fuchsia-400" />
                <div>
                  <p className="font-semibold text-sm">Add Baddie Pro — $9/mo</p>
                  <p className="text-white/50 text-xs">Analytics, premium themes, custom domain</p>
                </div>
              </div>
              <Switch checked={addPro} onCheckedChange={setAddPro} />
            </div>
          </div>

          <Button onClick={checkout} disabled={checkingOut || !handle} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 h-12 text-base">
            {checkingOut ? <Loader2 className="w-5 h-5 animate-spin" /> : (<><CreditCard className="w-4 h-4 mr-1" /> Checkout — ${(total / 100).toFixed(2)}</>)}
          </Button>
        </div>

        {/* Live card preview */}
        <div className="lg:sticky lg:top-24 h-fit">
          <p className="text-xs uppercase tracking-widest text-white/30 mb-3 text-center">Your card</p>
          <CardMockup design={design} handle={handle || "yourname"} photo={photo} name={name} />
          <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10 text-sm text-white/60 space-y-2">
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-fuchsia-400" /> NFC chip pre-programmed to your URL</p>
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-fuchsia-400" /> Change anything later — no reprogramming</p>
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-fuchsia-400" /> Free shipping in the US</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CardMockup({ design, handle, photo, name }) {
  const d = CARD_DESIGNS.find((x) => x.id === design) || CARD_DESIGNS[0];
  return (
    <div className="relative mx-auto" style={{ perspective: 1000 }}>
      <div
        className="relative w-[300px] h-[190px] rounded-2xl shadow-2xl overflow-hidden mx-auto"
        style={{ background: d.bg, transform: "rotate(-6deg)" }}
      >
        <div className="absolute inset-0 p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-lg grid place-items-center font-black text-xl" style={{ color: d.accent, border: `1px solid ${d.accent}40` }}>B</div>
            {photo && <img src={photo} alt="" className="w-10 h-10 rounded-lg object-cover" />}
          </div>
          <div>
            <p className="font-bold text-sm" style={{ color: d.accent }}>{name || "Your name"}</p>
            <p className="text-[11px] opacity-70" style={{ color: d.accent }}>baddie.card/u/{handle}</p>
          </div>
          <div className="flex items-end justify-end">
            <div className="flex gap-0.5 items-center">
              <span className="text-[8px]" style={{ color: d.accent }}>NFC</span>
              <div className="w-6 h-4 rounded-sm border" style={{ borderColor: `${d.accent}60` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}