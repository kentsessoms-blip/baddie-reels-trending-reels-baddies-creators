import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import ProfileEditor from "@/components/ProfileEditor";
import LinkManager from "@/components/LinkManager";
import ThemeStudio from "@/components/ThemeStudio";
import { User, Link2, ExternalLink, Loader2, LogOut, QrCode, Palette, Crown, Sparkles } from "lucide-react";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("profile");
  const [creating, setCreating] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [proUpgrading, setProUpgrading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("pro") === "success") {
      toast({ title: "Welcome to Baddie Pro! ✨" });
      window.history.replaceState({}, "", "/dashboard");
    }
  }, []);

  const upgradeToPro = async () => {
    setProUpgrading(true);
    try {
      const res = await base44.functions.invoke("createCheckoutSession", {
        mode: "pro",
        origin: window.location.origin,
        email: user.email,
        metadata: { type: "pro_subscription", user_id: user.id },
      });
      if (res.data?.url) window.location.href = res.data.url;
      else toast({ title: res.data?.error || "Upgrade failed", variant: "destructive" });
    } catch (e) {
      toast({ title: "Upgrade failed", variant: "destructive" });
    } finally {
      setProUpgrading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const found = await base44.entities.BaddieProfile.filter({ created_by_id: me.id });
        if (found[0]) setProfile(found[0]);
      } catch (e) {
        // not logged in — ProtectedRoute handles redirect
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const createProfile = async (e) => {
    e.preventDefault();
    const username = newUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!username) return;
    setCreating(true);
    try {
      const existing = await base44.entities.BaddieProfile.filter({ username });
      if (existing.length) {
        toast({ title: "That username is taken", variant: "destructive" });
        setCreating(false);
        return;
      }
      const created = await base44.entities.BaddieProfile.create({
        username,
        display_name: user.full_name || username,
        theme_color: "#ec4899",
      });
      setProfile(created);
      toast({ title: "Profile created!" });
    } catch (e) {
      toast({ title: "Failed to create profile", variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const logout = async () => {
    await base44.auth.logout();
  };

  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400" /></div>;
  }

  // No profile yet — onboarding
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#0b0b12] text-white grid place-items-center px-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black text-2xl mx-auto">B</div>
            <h1 className="mt-4 text-2xl font-bold">Claim your Baddie handle</h1>
            <p className="text-white/50 text-sm mt-2">Pick your username — this becomes your Baddie.Card URL.</p>
          </div>
          <form onSubmit={createProfile} className="space-y-4">
            <div>
              <Label>baddie.card/u/</Label>
              <div className="flex items-center mt-1.5">
                <span className="px-3 py-2 rounded-l-lg bg-white/5 border border-r-0 border-white/10 text-white/40 text-sm">u/</span>
                <Input
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="yourname"
                  className="rounded-l-none bg-white/5 border-white/10"
                  autoFocus
                />
              </div>
            </div>
            <Button type="submit" disabled={creating} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create my profile"}
            </Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white">
      {/* Top bar */}
      <header className="border-b border-white/5 sticky top-0 z-20 bg-[#0b0b12]/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center font-black">B</div>
            <span className="font-semibold">Baddie<span className="text-fuchsia-400">.Card</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <a href={`/u/${profile.username}`} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" className="rounded-full bg-transparent border-white/15 text-white hover:bg-white/10">
                <ExternalLink className="w-3.5 h-3.5 mr-1" /> View
              </Button>
            </a>
            <Button onClick={logout} variant="ghost" size="sm" className="text-white/50 hover:text-white"><LogOut className="w-4 h-4" /></Button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-5 py-6 grid lg:grid-cols-[220px_1fr] gap-6">
        {/* Sidebar */}
        <nav className="flex lg:flex-col gap-1 overflow-x-auto">
          {[
            { id: "profile", label: "Profile", icon: User },
            { id: "links", label: "Links", icon: Link2 },
            { id: "theme", label: "Theme", icon: Palette },
            { id: "card", label: "My Card", icon: QrCode },
            { id: "pro", label: "Pro", icon: Crown },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                tab === t.id ? "bg-gradient-to-r from-fuchsia-500/20 to-pink-500/20 text-white border border-fuchsia-500/30" : "text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div>
          {tab === "profile" && <ProfileEditor profile={profile} onSaved={setProfile} />}
          {tab === "links" && <LinkManager profileId={profile.id} />}
          {tab === "theme" && <ThemeStudio profile={profile} onSaved={setProfile} />}
          {tab === "pro" && (
            <div className="space-y-5">
              {profile.is_pro ? (
                <div className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-600/20 to-amber-500/10 border border-fuchsia-500/30">
                  <div className="flex items-center gap-2"><Crown className="w-5 h-5 text-amber-400" /><h2 className="font-bold text-lg">You're a Baddie Pro</h2></div>
                  <p className="text-white/50 text-sm mt-2">Premium themes, analytics, and custom domain are unlocked.</p>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-600/20 to-purple-700/10 border border-white/10">
                  <div className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-fuchsia-400" /><h2 className="font-bold text-lg">Upgrade to Baddie Pro</h2></div>
                  <p className="text-white/50 text-sm mt-2">$9/month — unlock premium themes (Neon, Luxury), profile analytics, and a custom domain.</p>
                  <ul className="mt-4 space-y-2 text-sm text-white/70">
                    <li>• Premium theme presets & animations</li>
                    <li>• Profile view & link tap analytics</li>
                    <li>• Custom domain support</li>
                  </ul>
                  <Button onClick={upgradeToPro} disabled={proUpgrading} className="mt-5 rounded-full bg-gradient-to-r from-fuchsia-500 to-amber-500">
                    {proUpgrading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Upgrade for $9/mo</>}
                  </Button>
                </div>
              )}
            </div>
          )}
          {tab === "card" && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-600/20 to-purple-700/10 border border-white/10 text-center">
                <h2 className="font-bold text-lg">Your Baddie.Card URL</h2>
                <p className="text-white/50 text-sm mt-1">Program your NFC chip to open this link.</p>
                <div className="mt-4 px-4 py-3 rounded-xl bg-black/40 border border-white/10 font-mono text-sm break-all">
                  baddie.card/u/{profile.username}
                </div>
                <a href={`/u/${profile.username}`} target="_blank" rel="noreferrer">
                  <Button className="mt-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">Open my profile</Button>
                </a>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <h3 className="font-semibold flex items-center gap-2"><QrCode className="w-4 h-4 text-fuchsia-400" /> QR backup</h3>
                <p className="text-white/40 text-sm mt-1">Scan to open your profile — works even without an NFC tap.</p>
                <div className="mt-4 grid place-items-center p-4 rounded-xl bg-white">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin + "/u/" + profile.username)}`} alt="QR" className="w-44 h-44" />
                </div>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <h3 className="font-semibold">Order a physical card</h3>
                <p className="text-white/40 text-sm mt-1">Design your card, pay securely, and we ship it pre-programmed to your URL.</p>
                <Link to="/order">
                  <Button className="mt-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">Order my card</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}