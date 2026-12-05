import React, { useState, useEffect } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import useUnsavedNavigation from '@/components/dashboard/useUnsavedNavigation';
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import ProfileEditor from "@/components/ProfileEditor";
import TestimonialManager from "@/components/TestimonialManager";
import LinkManager from "@/components/LinkManager";
import ThemeStudio from "@/components/ThemeStudio";
import ProfileTemplateLibrary from "@/components/profile/ProfileTemplateLibrary";
import LinkImportPanel from "@/components/profile/LinkImportPanel";
import CardsManager from "@/components/CardsManager";
import ConnectBaddieLink from '@/components/ConnectBaddieLink';
import OrderTracker from "@/components/OrderTracker";
import BillingPanel from "@/components/BillingPanel";
import MemberActions from "@/components/MemberActions";
import MemberDestinations from "@/components/baddiepage/MemberDestinations";
import CardBenefitPanel from "@/components/CardBenefitPanel";
import NfcToolsHub from "@/components/NfcToolsHub";
import AnalyticsDashboard from "@/components/analytics/AnalyticsDashboard";
import { LazyVibesGrowthTab, ChartSuspense } from "@/components/charts/lazyCharts";
import ContactLeadsPanel from "@/components/ContactLeadsPanel";
import FollowersPanel from "@/components/FollowersPanel";
import GetFeaturedPanel from "@/components/dashboard/GetFeaturedPanel";
import MyCardsPanel from "@/components/dashboard/MyCardsPanel";
import MemberIdentityPanel from "@/components/dashboard/MemberIdentityPanel";
import MyTapPanel from "@/components/dashboard/MyTapPanel";
import GetYourTapPanel from "@/components/dashboard/GetYourTapPanel";
import PremiumTrialPanel from "@/components/PremiumTrialPanel";
import BaddieAiPanel from "@/components/dashboard/BaddieAiPanel";
import BookingManager from "@/components/booking/BookingManager";
import MyReelsManager from "@/components/dashboard/MyReelsManager";
import CreatorSummaryDashboard from "@/components/dashboard/CreatorSummaryDashboard";
import ShareProfileButton from "@/components/dashboard/ShareProfileButton";
import LatestVideoPanel from "@/components/dashboard/LatestVideoPanel";
import VibeCreateActions from "@/components/dashboard/VibeCreateActions";
import { trialDaysLabel } from "@/lib/premiumTrialCopy";
import MobileNav from "@/components/nav/MobileNav";
import { User, Link2, ExternalLink, Loader2, LogOut, Nfc, Palette, CreditCard, Package, BarChart3, QrCode, Contact, Heart, Sparkles, Brain, Hash, Smartphone, Film, Youtube, TrendingUp, LayoutTemplate, CalendarDays, Import as ImportIcon } from "lucide-react";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const tab = ['summary', 'profile', 'identity', 'mytap', 'featured', 'links', 'import', 'reels', 'video', 'analytics', 'growth', 'contacts', 'followers', 'bookings', 'tools', 'ai', 'templates', 'theme', 'card', 'mycards', 'orders', 'pro'].includes(requestedTab) ? requestedTab : 'summary';
  const [dirty, setDirty] = useState(false);
  const [profileDirty, setProfileDirty] = useState(false);
  const confirmLeave = useUnsavedNavigation(dirty || profileDirty);
  const setTab = (next) => {
    if (next === tab) return;
    const params = new URLSearchParams(searchParams);
    params.set('tab', next);
    setSearchParams(params);
  };
  const [cardRefresh, setCardRefresh] = useState(0);
  const [entitlement, setEntitlement] = useState(null);
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("billing") === "success") toast({ title: "Checkout completed", description: "Your plan updates after Stripe verifies payment." });
    if (p.get("billing") === "cancel") toast({ title: "Checkout canceled", description: "No plan change was made." });
    if (p.get("billing") === "failed") toast({ title: "Payment failed", description: "Update your payment method in Billing.", variant: "destructive" });
    if (p.has('billing')) {
      p.delete('billing');
      setSearchParams(p, { replace: true });
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        const found = await base44.entities.BaddieProfile.filter({ created_by_id: me.id });
        if (found[0]) setProfile(found[0]);
      } catch (e) {
        setLoadError("We couldn't load your account or profile. Please reload this page or contact support if it continues.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    base44.functions.invoke("getPremiumEntitlement", {})
      .then((res) => setEntitlement(res.data || null))
      .catch(() => setEntitlement(null));
  }, []);

  const activateTrial = async () => {
    setActivating(true);
    try {
      const res = await base44.functions.invoke("startPremiumTrial", {});
      if (res.data?.error) throw new Error(res.data.error);
      setEntitlement(res.data.entitlement || null);
      toast({ title: "Premium trial started", description: "14 days of Premium. No card was taken and no charge was created." });
    } catch (error) {
      toast({ title: error.message || "Unable to start the trial", variant: "destructive" });
    } finally {
      setActivating(false);
    }
  };

  const logout = async () => {
    if (confirmLeave()) await base44.auth.logout();
  };

  if (loading) {
    return <div className="mobile-fullscreen-page min-h-screen grid place-items-center bg-[#0b0b12] text-white"><Loader2 className="w-8 h-8 animate-spin text-fuchsia-400" /></div>;
  }

  if (loadError) return <div role="alert" className="mobile-fullscreen-page min-h-screen grid place-items-center px-6 text-center">{loadError}</div>;
  if (!profile) return <Navigate to="/onboarding" replace />;

  // Display-only premium overlay for premium surfaces (Theme Studio + Pro link
  // extras). Wallet-pass gating keeps reading the real stored plan, so an active
  // trial can never unlock a pass.
  const editorProfile = entitlement?.premium && entitlement.source === "trial" ? { ...profile, is_pro: true } : profile;

  return (
    <div className="mobile-fullscreen-page min-h-screen bg-[#0b0b12] text-white">
      {/* Top bar */}
      <header className="border-b border-white/5 sticky top-0 z-20 bg-[#0b0b12]/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2">
            <span className="font-serif text-xl font-semibold">BaddieLink<sup className="ml-0.5 text-[8px]">™</sup></span>
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2 min-w-0">
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-white/70 whitespace-nowrap">
              {entitlement?.premium
                ? entitlement.source === "trial" ? `Trial · ${trialDaysLabel(entitlement.trial?.days_left)}` : entitlement.plan_label
                : "Free plan"}
            </span>
            <ShareProfileButton profile={profile} />
            <a href={`/${profile.username}`} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" className="rounded-full bg-transparent border-white/15 text-white hover:bg-white/10">
                <ExternalLink className="w-3.5 h-3.5 mr-1" /> View
              </Button>
            </a>
            <Link to="/help" className="px-3 py-2 text-sm underline">Help / Support</Link>
            <Button onClick={logout} variant="ghost" size="sm" className="text-white/50 hover:text-white"><LogOut className="w-4 h-4" /></Button>
            <MobileNav />
          </div>
        </div>
      </header>

      <section aria-label="Profile setup" className="max-w-5xl mx-auto px-5 pt-6 min-w-0">
        <ProfileEditor profile={profile} onSaved={setProfile} onDirtyChange={setProfileDirty} />
      </section>

      <div className="max-w-5xl mx-auto px-5 py-6 grid lg:grid-cols-[220px_minmax(0,1fr)] gap-6">
        {/* Sidebar */}
        <nav className="flex lg:flex-col gap-1 overflow-x-auto">
          {[
            { id: "summary", label: "Summary", icon: BarChart3 },
            { id: "profile", label: "Baddie Profile", icon: User },
            { id: "identity", label: "My Identity", icon: Hash },
            { id: "mytap", label: "My Tap", icon: Smartphone },
            { id: "get-tap", label: "Get Your Tap", icon: Nfc },
            { id: "featured", label: "Get Featured", icon: Sparkles },
            { id: "links", label: "Links", icon: Link2 },
            { id: "import", label: "Import Links", icon: ImportIcon },
            { id: "reels", label: "My Baddie Reels", icon: Film },
            { id: "video", label: "Latest Video", icon: Youtube },
            { id: "analytics", label: "Analytics", icon: BarChart3 },
            { id: "growth", label: "Video Growth", icon: TrendingUp },
            { id: "contacts", label: "Contacts", icon: Contact },
            { id: "followers", label: "Followers", icon: Heart },
            { id: "bookings", label: "Bookings", icon: CalendarDays },
            { id: "tools", label: "BaddieLink tools", icon: QrCode },
            { id: "ai", label: "Baddie AI", icon: Brain },
            { id: "templates", label: "Templates", icon: LayoutTemplate },
            { id: "theme", label: "Theme", icon: Palette },
            { id: "card", label: "My BaddieLinks", icon: Nfc },
            { id: "mycards", label: "My Cards", icon: Nfc },
            { id: "orders", label: "Orders", icon: Package },
            { id: "pro", label: "Billing", icon: CreditCard },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                tab === t.id ? "bg-gradient-to-r from-fuchsia-500/20 to-pink-500/20 text-white border border-fuchsia-500/30" : "text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="min-w-0 space-y-6">
          <MemberDestinations profile={profile} onOpenTab={setTab} />
          <MemberActions profile={profile} user={user} entitlement={entitlement} />
          {tab === "summary" && <VibeCreateActions authenticated={!!user} />}
          {tab === "summary" && <CreatorSummaryDashboard user={user} profile={profile} />}
          {tab === "profile" && <TestimonialManager profile={profile} user={user} />}
          {tab === "identity" && <MemberIdentityPanel user={user} profile={profile} />}
          {tab === "mytap" && <MyTapPanel user={user} profile={profile} entitlement={entitlement} onOpenTab={setTab} />}
          {tab === "get-tap" && (
            <GetYourTapPanel
              user={user}
              profile={profile}
              entitlement={entitlement}
              onUpgrade={() => setTab("pro")}
              onOpenTab={setTab}
            />
          )}
          {tab === "featured" && <GetFeaturedPanel />}
          {tab === "tools" && <NfcToolsHub profile={profile} onUpgrade={() => setTab("pro")} />}
          {tab === "ai" && (
            <BaddieAiPanel
              profile={profile}
              entitlement={entitlement}
              onUpgrade={() => setTab("pro")}
              onOpenTab={setTab}
              onProfileSaved={setProfile}
            />
          )}
          {tab === "links" && <LinkManager profileId={profile.id} profile={editorProfile} entitlement={entitlement} />}
          {tab === "import" && <LinkImportPanel profile={profile} onOpenTab={setTab} />}
          {tab === "reels" && <MyReelsManager profile={profile} entitlement={entitlement} />}
          {tab === "video" && <LatestVideoPanel profile={profile} />}
          {tab === "analytics" && <AnalyticsDashboard profile={profile} />}
          {tab === "growth" && <ChartSuspense><LazyVibesGrowthTab /></ChartSuspense>}
          {tab === "contacts" && <ContactLeadsPanel profile={profile} />}
          {tab === "followers" && <FollowersPanel profile={profile} />}
          {tab === "bookings" && <BookingManager profile={profile} />}
          {tab === "templates" && <ProfileTemplateLibrary profile={editorProfile} entitlement={entitlement} onApplied={setProfile} />}
          {tab === "theme" && <ThemeStudio profile={editorProfile} onSaved={setProfile} onDirtyChange={setDirty} />}
          {tab === "pro" && <BillingPanel profile={profile} />}
          {tab === "mycards" && <MyCardsPanel user={user} />}
          {tab === "card" && <><ConnectBaddieLink onConnected={() => setCardRefresh(n => n + 1)} /><CardBenefitPanel profile={profile} user={user} /><CardsManager key={cardRefresh} profile={profile} user={user} /></>}
          {tab === "orders" && <OrderTracker user={user} />}
          <PremiumTrialPanel
            entitlement={entitlement}
            activating={activating}
            onActivate={activateTrial}
            onUpgrade={() => setTab("pro")}
          />
          <button onClick={() => setTab('card')} className="w-full rounded-2xl bg-rose-500 px-6 py-4 text-left leading-snug break-words font-semibold text-white shadow-lg hover:bg-rose-600 transition">Connect My Card or NFC Device</button>
        </div>
      </div>
    </div>
  );
}