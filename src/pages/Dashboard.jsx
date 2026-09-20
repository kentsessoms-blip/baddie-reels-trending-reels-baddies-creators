import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import ProfileEditor from "@/components/ProfileEditor";
import LinkManager from "@/components/LinkManager";
import { User, Link2, ExternalLink, Loader2, LogOut, QrCode } from "lucide-react";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("profile");
  const [creating, setCreating] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const navigate = useNavigate();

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
            { id: "card", label: "My Card", icon: QrCode },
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
                <p className="text-white/40 text-sm mt-1">Coming soon — design your card, pay, and we ship it pre-programmed to your URL.</p>
                <Button disabled variant="outline" className="mt-4 rounded-full bg-transparent border-white/15 text-white/60">Order soon</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}