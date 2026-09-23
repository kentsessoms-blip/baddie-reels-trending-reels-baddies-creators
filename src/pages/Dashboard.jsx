import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import ProfileEditor from "@/components/ProfileEditor";
import TestimonialManager from "@/components/TestimonialManager";
import LinkManager from "@/components/LinkManager";
import ThemeStudio from "@/components/ThemeStudio";
import CardsManager from "@/components/CardsManager";
import OrderTracker from "@/components/OrderTracker";
import BillingPanel from "@/components/BillingPanel";
import MemberActions from "@/components/MemberActions";
import CardBenefitPanel from "@/components/CardBenefitPanel";
import DigitalTapPanel from "@/components/DigitalTapPanel";
import AnalyticsDashboard from "@/components/analytics/AnalyticsDashboard";
import { User, Link2, ExternalLink, Loader2, LogOut, Nfc, Palette, CreditCard, Package, BarChart3 } from "lucide-react";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("profile");
  const [creating, setCreating] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("billing") === "success") toast({ title: "Checkout completed", description: "Your plan updates after Stripe verifies payment." });
    if (p.get("billing") === "cancel") toast({ title: "Checkout canceled", description: "No plan change was made." });
    if (p.get("billing") === "failed") toast({ title: "Payment failed", description: "Update your payment method in Billing.", variant: "destructive" });
    if (p.has("billing")) window.history.replaceState({}, "", "/dashboard");
  }, []);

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
    const RESERVED = ["login","register","dashboard","order","admin","t","u","api","functions","forgotpassword","resetpassword","settings","account","help","support","about","terms","privacy","search","pricing"];
    if (RESERVED.includes(username)) {
      toast({ title: "That username is reserved — try another", variant: "destructive" });
      return;
    }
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
        visibility: "public",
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
            <img src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="Baddie.Cards" className="h-20 w-auto rounded-full mx-auto" />
            <h1 className="mt-4 text-2xl font-bold">Claim your Baddie handle</h1>
            <p className="text-white/50 text-sm mt-2">Pick your username — this becomes your BaddieTap URL.</p>
          </div>
          <form onSubmit={createProfile} className="space-y-4">
            <div>
              <Label>baddie.id/</Label>
              <Input
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="yourname"
                className="bg-white/5 border-white/10 mt-1.5"
                autoFocus
              />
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
            <img src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="Baddie.Cards" className="h-9 w-auto rounded-full" />
          </Link>
          <div className="flex items-center gap-2">
            <a href={`/${profile.username}`} target="_blank" rel="noreferrer">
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
            { id: "analytics", label: "Analytics", icon: BarChart3 },
            { id: "theme", label: "Theme", icon: Palette },
            { id: "card", label: "My Cards", icon: Nfc },
            { id: "orders", label: "Orders", icon: Package },
            { id: "pro", label: "Billing", icon: CreditCard },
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
        <div className="space-y-6">
          <MemberActions profile={profile} user={user} />
          <DigitalTapPanel profile={profile} onUpgrade={() => setTab("pro")} />
          {tab === "profile" && <><ProfileEditor profile={profile} onSaved={setProfile} /><TestimonialManager profile={profile} user={user} /></>}
          {tab === "links" && <LinkManager profileId={profile.id} />}
          {tab === "analytics" && <AnalyticsDashboard profile={profile} />}
          {tab === "theme" && <ThemeStudio profile={profile} onSaved={setProfile} />}
          {tab === "pro" && <BillingPanel profile={profile} />}
          {tab === "card" && <><CardBenefitPanel profile={profile} user={user} /><CardsManager profile={profile} user={user} /></>}
          {tab === "orders" && <OrderTracker user={user} />}
        </div>
      </div>
    </div>
  );
}