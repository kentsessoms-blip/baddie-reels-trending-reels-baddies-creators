import PausedProfileBanner from '@/components/profile/PausedProfileBanner';
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import PageNotFound from "@/lib/PageNotFound";

// Reserved pathnames that must never resolve to a username profile.
// These render a real 404 instead of "the profile @pricing doesn't exist".
const RESERVED_USERNAMES = new Set([
  "pricing", "dashboard", "admin", "login", "register", "forgot-password",
  "reset-password", "order", "t", "api", "settings", "account", "billing",
  "cards", "analytics", "help", "support", "about", "terms", "privacy",
  "contact", "blog", "search", "oauthconsent",
  // Real routes that must win over a username of the same name.
  "home", "profile", "links", "reels", "vibes", "tap", "features", "how-it-works",
  // Region hubs that were never built: a real 404, not a fake profile.
  "europe", "africa", "asia", "south-america",
]);
import { base44 } from "@/api/base44Client";
import { Lock, MapPin, Briefcase, Globe, ArrowUpRight, ExternalLink, Share2, QrCode, Check, Download, UserPlus, Pencil, ShieldAlert, Play, Link2, ShoppingBag, Nfc } from "lucide-react";
import ProfileHubTabs from "@/components/profile/hub/ProfileHubTabs";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/baddieServices";
import { getFontFamily, getBackgroundStyle, getButtonStyle, getAnimationClass, hasGoodContrast } from "@/lib/profileTheme";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";
import { downloadVCard } from "@/lib/vcard";
import VisitorContactForm from "@/components/VisitorContactForm";
import ProfileReceptionist from "@/components/ai/ProfileReceptionist";
import AgeGateInterstitial from "@/components/AgeGateInterstitial";
import PublicProfileQr from "@/components/PublicProfileQr";
import AdultsOnlyOverlay from "@/components/AdultsOnlyOverlay";
import PrivateGate from "@/components/PrivateGate";
import { Switch } from "@/components/ui/switch";
import { detectPlatform, detectDevice } from "@/lib/platforms";
import { smartOrderLinks } from "@/lib/smartOrder";
import LiveLinkCard from "@/components/LiveLinkCard";
import BaddiePageMedia from '@/components/BaddiePageMedia';
import CreatorPortfolio from '@/components/portfolio/CreatorPortfolio';
import ProfileShortsSection from "@/components/shorts/ProfileShortsSection";
import ProfileReelsStrip from "@/components/reels/ProfileReelsStrip";
import ProfileLatestVideo from "@/components/profile/ProfileLatestVideo";
import { Image } from '@/components/ui/image';
import VerifiedBaddieIdentity from '@/components/VerifiedBaddieIdentity';
import LinkBackgroundPhoto from '@/components/LinkBackgroundPhoto';
import ProfileCoverBanner from '@/components/ProfileCoverBanner';
import '@/components/verifiedBaddie.css';
import { profileUrl as buildProfileUrl, baddiePageUrl } from "@/lib/profileUrl";
import { useProfileMetadata } from "@/components/profile/useProfileMetadata";
import "@/components/profile/hyperpop-profile.css";
import ProfileFooter from "@/components/profile/ProfileFooter";
import ProfileSocialShareBar from "@/components/profile/ProfileSocialShareBar";
import ProfileViewCounter from '@/components/profile/ProfileViewCounter';
import PublicProfileIdentity from "@/components/profile/PublicProfileIdentity";
import BaddiePageLinkCard from "@/components/profile/BaddiePageLinkCard";
import BookNowButton from "@/components/profile/BookNowButton";
import BookingSection from "@/components/booking/BookingSection";
import { findBookingLink } from "@/lib/bookingLink";
import PersonalBaddiePage from "@/components/baddiepage/PersonalBaddiePage";
import ProfileOwnerTabs from "@/components/vibes/saved/ProfileOwnerTabs";
import ProfileSavedTab from "@/components/vibes/saved/ProfileSavedTab";

const isValidPublicUrl = (u) => {
  if (!u) return false;
  try { const url = new URL(u); return ["http:", "https:", "mailto:"].includes(url.protocol); }
  catch { return false; }
};

export default function BaddieProfile({ expanded = false }) {
  const { username: rawUsername } = useParams();
  // Supports both /@username (canonical) and legacy /username links.
  const username = (rawUsername || "").replace(/^@/, "");
  const [linkCounts, setLinkCounts] = useState({});
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [assistant, setAssistant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [viewer, setViewer] = useState(null);
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [ageGate, setAgeGate] = useState(null);
  const [hide18Plus, setHide18Plus] = useState(false);
  const [adultsUnlocked, setAdultsUnlocked] = useState(false);
  // The owner can switch their own page between the public profile and the
  // vibes they saved. Visitors never see this control.
  const [ownerView, setOwnerView] = useState("profile");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const visitSource = new URLSearchParams(window.location.search).get("source");
        const token = localStorage.getItem(`baddie_age_token_${username}`) || "";
        const res = await base44.functions.invoke("getPublicProfile", {
          username,
          age_token: token,
          access_grant: sessionStorage.getItem(`baddie_grant_${username.toLowerCase()}`) || "",
          source: ["nfc", "qr"].includes(visitSource) ? visitSource : "direct",
          device_type: detectDevice(),
          referrer: document.referrer || "direct",
        });
        if (cancelled) return;
        const data = res.data;
        if (!data || data.error === "not_found" || data.error === "profile_unavailable") {
          setProfile(false);
          return;
        }
        if (data.restricted) {
          setAgeGate(data);
          setProfile(data.profile);
          setLinks([]);
          setTestimonials([]);
          setPortfolio([]);
          setUnlocked(false);
          return;
        }
        setAgeGate(null);
        setProfile(data.profile);
        setLinks(data.links || []);
        setTestimonials(data.testimonials || []);
        setPortfolio(data.portfolio || []);
        setAssistant(data.assistant || null);
        setUnlocked(true);
        // A signed-out visitor has no session to confirm, so the probe is
        // skipped and never puts a 401 in the console.
        const currentViewer = base44.auth.hasToken?.() ? await base44.auth.me().catch(() => null) : null;
        setViewer(currentViewer);
        if (data.profile.smart_links) {
          base44.functions.invoke("getLinkRanking", { profile_id: data.profile.id })
            .then((r) => setLinkCounts(r.data?.counts || {}))
            .catch(() => setLinkCounts({}));
        }
      } catch (e) {
        if (!cancelled) setProfile(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [username]);

  // Central metadata for the profile route (title, OG, Twitter, canonical,
  // robots). Replaces the three scattered effects above so no other route can
  // leak its title into a profile and a profile can never leak another member's
  // metadata. See src/components/profile/useProfileMetadata.js.
  const metaStatus = loading
    ? "loading"
    : profile === false
      ? "notfound"
      : ageGate?.restricted
        ? "restricted"
        : "ready";
  useProfileMetadata({ profile, status: metaStatus, routeUsername: username, expanded });

  useEffect(() => {
    if (!expanded || loading || profile !== false) return;
    const tag = document.createElement("meta");
    tag.name = "prerender-status-code";
    tag.content = "404";
    document.head.appendChild(tag);
    return () => tag.remove();
  }, [expanded, loading, profile]);

  useEffect(() => {
    if (profile && profile !== false && profile.adults_only) {
      const key = `baddie_adults_ok_${profile.id}`;
      if (sessionStorage.getItem(key) === "1") setAdultsUnlocked(true);
    }
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#07070b] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-2 border-fuchsia-500/30 border-t-fuchsia-500 rounded-full animate-spin" />
          <p className="text-xs text-white/40 tracking-wide">Loading profile…</p>
        </div>
      </div>
    );
  }

  // Reserved pathnames (e.g. /pricing) must not be treated as usernames.
  if (RESERVED_USERNAMES.has((username || "").toLowerCase())) {
    return <PageNotFound />;
  }

  if (profile === false) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#07070b] text-white text-center px-6">
        <div className="max-w-sm">
          <div className="mx-auto mb-5 h-16 w-16 rounded-2xl bg-gradient-to-br from-fuchsia-500/20 to-fuchsia-500/5 grid place-items-center ring-1 ring-white/10">
            <UserPlus className="h-7 w-7 text-fuchsia-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">No Baddie here yet</h1>
          <p className="text-white/45 mt-2 text-sm">The profile <span className="text-fuchsia-400 font-medium">@{username}</span> doesn't exist.</p>
          <Link to="/" className="inline-block mt-6 text-sm text-fuchsia-400 hover:underline focus:outline-none focus-visible:underline">← Back home</Link>
        </div>
      </div>
    );
  }

  // 18+ age-restricted interstitial — server-enforced; no content is exposed
  // until the visitor completes a self-attestation (or is owner/admin).
  if (ageGate?.restricted && ageGate?.is_age_restricted) {
    return <AgeGateInterstitial profile={ageGate.profile} onAttested={() => window.location.reload()} />;
  }

  if (ageGate?.paused) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#07070b] text-white text-center px-6">
        <div className="max-w-sm">
          <div className="mx-auto mb-5 h-16 w-16 rounded-2xl bg-white/5 grid place-items-center ring-1 ring-white/10 text-2xl">⏸</div>
          <h1 className="text-2xl font-bold tracking-tight">Profile paused</h1>
          <p className="text-white/45 mt-2 text-sm">This Baddie Profile is temporarily unavailable.</p>
          <Link to="/" className="inline-block mt-6 text-sm text-fuchsia-400 hover:underline focus:outline-none focus-visible:underline">Back home</Link>
        </div>
      </div>
    );
  }

  if (ageGate?.restricted && ageGate?.private) {
    return <PrivateGate profile={ageGate.profile} viewer={viewer} onGranted={() => window.location.reload()} />;
  }

  const visibility = profile.visibility || (profile.is_private ? "private" : "public");
  const isOwner = viewer?.id === profile.created_by_id;

  if (visibility === "paused" && !isOwner) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#07070b] text-white text-center px-6">
        <div className="max-w-sm">
          <div className="mx-auto mb-5 h-16 w-16 rounded-2xl bg-white/5 grid place-items-center ring-1 ring-white/10 text-2xl">⏸</div>
          <h1 className="text-2xl font-bold tracking-tight">Profile paused</h1>
          <p className="text-white/45 mt-2 text-sm">This Baddie Profile is temporarily unavailable.</p>
          <Link to="/" className="inline-block mt-6 text-sm text-fuchsia-400 hover:underline focus:outline-none focus-visible:underline">Back home</Link>
        </div>
      </div>
    );
  }

  // Private gate (fallback) — server-side password verification via PrivateGate.
  if (visibility === "private" && !unlocked && !isOwner) {
    return <PrivateGate profile={profile} viewer={viewer} onGranted={() => window.location.reload()} />;
  }

  if (profile.adults_only && !adultsUnlocked) {
    return <AdultsOnlyOverlay profile={profile} onEnter={() => { sessionStorage.setItem(`baddie_adults_ok_${profile.id}`, "1"); setAdultsUnlocked(true); }} onLeave={() => { window.location.href = "/"; }} />;
  }

  // Share/QR always point at the member-specific BaddiePage, never at a preview
  // origin or a generic demo.
  const profileUrl = expanded ? baddiePageUrl(profile.username) : buildProfileUrl(profile.username);

  const copyProfileUrl = async () => {
    await navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareProfile = async () => {
    const url = profileUrl;
    const shareData = { title: profile.display_name, text: `Check out ${profile.display_name}'s Baddie Profile`, url };
    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }
    await copyProfileUrl();
  };

  const trackLinkClick = (link) => base44.entities.LinkClick.create({
    profile_id: profile.id,
    owner_id: profile.created_by_id,
    link_id: link.id,
    link_label: link.label,
    link_url: link.url,
    platform: detectPlatform(link.url),
    device_type: detectDevice(),
    referrer: document.referrer || "direct",
  }).catch(() => {});

  // Protected links: the destination never reaches the browser until the server
  // verifies the password / subscriber email (unlockProtectedLink).
  const openProtectedLink = async (e, link) => {
    if (!link.access_level || link.access_level === "public") { trackLinkClick(link); return; }
    e.preventDefault();
    let password = "";
    if (link.access_level === "password") {
      password = window.prompt("Enter the password for this VIP link");
      if (password === null) return;
    }
    const popup = window.open("about:blank", "_blank");
    try {
      const res = await base44.functions.invoke("unlockProtectedLink", {
        username: profile.username,
        link_id: link.id,
        password,
        access_grant: sessionStorage.getItem(`baddie_grant_${profile.username.toLowerCase()}`) || "",
        age_token: localStorage.getItem(`baddie_age_token_${username}`) || "",
      });
      trackLinkClick(link);
      if (popup) { popup.opener = null; popup.location.href = res.data.url; }
    } catch {
      popup?.close();
      alert(link.access_level === "subscriber" ? "This link is for approved subscribers only." : "Incorrect password.");
    }
  };

  const isProProfile = profile.is_pro === true || profile.membership_comped === true || profile.subscription_status === "active" || (!!profile.subscription_plan && profile.subscription_plan !== "free");
  // Vibes never render as ordinary link buttons — they belong to the BaddieVibes strip.
  const enabled = links.filter((link) => link.enabled && link.category !== "reel" && (isProProfile || link.category !== "promo"));
  const live = enabled.filter((link) => link.is_live && link.category !== "promo");
  const orderedLive = profile.smart_links ? smartOrderLinks(live, linkCounts) : live;
  const featured = enabled.filter((link) => link.featured && !link.is_live && link.category !== "promo");
  const manualRest = enabled.filter((link) => !link.featured && !link.is_live);
  const restAll = profile.smart_links ? smartOrderLinks(manualRest, linkCounts) : manualRest;
  const rest = restAll.filter((link) => !link.is_18_plus);
  const rest18Plus = restAll.filter((link) => link.is_18_plus);
  // A creator's own appointment service (Calendly, Booksy, …) becomes the
  // primary Book Now action above everything else.
  const bookingLink = findBookingLink(enabled);
  const categoryLabel = (link, index) => {
    if (profile.smart_links || link.category === "promo" || link.category === "profile") return null;
    const previous = rest[index - 1];
    return previous?.category === link.category ? null : CATEGORY_LABELS[link.category];
  };

  const bg = getBackgroundStyle(profile);
  const font = getFontFamily(profile);
  const anim = getAnimationClass(profile);
  const theme = profile.theme_color || "#ec4899";
  // A photo/video background always renders behind a dark scrim (getBackgroundStyle),
  // so the whole page must use the on-dark palette there too — otherwise the name,
  // handle, bio and cards are drawn dark-on-dark over the member's photo.
  // This layout uses the opaque plum Hyperpop surface, regardless of the member's light-mode preference.
  const dark = true;
  const verifiedTheme = profile.theme_preset === "verified_baddie";

  let pageStyle = bg.style;
  if (!profile.background_type || profile.background_type === "none") {
    pageStyle = dark
      ? { background: `radial-gradient(120% 70% at 50% 0%, ${theme}22, transparent 60%), linear-gradient(180deg,#0c0c14 0%,#07070b 100%)` }
      : { background: `radial-gradient(120% 70% at 50% 0%, ${theme}12, transparent 60%), linear-gradient(180deg,#ffffff 0%,#f6f6f9 100%)` };
  }

  const LinkIcon = ({ link }) =>
    link.custom_image ? (
      <Image src={link.custom_image} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />
    ) : (
      <ServiceBadge link={link} size={40} />
    );

  const linkSpacing = profile.link_spacing != null ? Number(profile.link_spacing) : 10;

  const cardBase = dark
    ? "bg-white/[0.055] border-white/10 hover:bg-white/[0.09] hover:border-white/20"
    : "bg-white border-black/[0.07] hover:border-black/15 shadow-sm hover:shadow-md";


  if (expanded) return <PersonalBaddiePage profile={profile} viewer={viewer} links={links} enabled={enabled} testimonials={testimonials} portfolio={portfolio} assistant={assistant} isOwner={isOwner} url={profileUrl} onOpen={openProtectedLink} onTrack={trackLinkClick} />;

  return (
    <div className={`dark hyperpop-profile min-h-screen relative ${verifiedTheme ? "vb-page" : dark ? "text-white" : "text-neutral-900"}`} style={{ fontFamily: font, ...pageStyle, ...(verifiedTheme ? { background: "#000" } : {}) }}>
      {isOwner && <PausedProfileBanner profile={profile} />}
      <div className="hp-bg" aria-hidden="true" style={{ background: 'linear-gradient(135deg, hsl(var(--bl-pink-deep)), hsl(var(--bl-violet)), var(--hp-plum))' }}>{profile.cover_url && <Image src={profile.cover_url} alt="" className="h-full w-full" fittingType="fill" />}</div>
      {!verifiedTheme && bg.hasMedia && (
        <div className="absolute inset-0 -z-10" style={{ background: dark ? "#07070b" : "#ffffff" }}>
          {bg.isVideo ? (
            <video src={bg.media} autoPlay muted loop playsInline className="w-full h-full object-cover" onError={(e) => { e.target.style.display = "none"; }} />
          ) : (
            <img src={bg.media} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = "none"; }} />
          )}
          <div className={`absolute inset-0 ${bg.overlay}`} />
        </div>
      )}

      <div className={`hp-shell max-w-md mx-auto px-5 pb-14 relative ${anim} ${verifiedTheme ? "vb-shell" : ""}`} style={verifiedTheme ? undefined : { paddingTop: "env(safe-area-inset-top)" }}>
        {/* Header / identity */}
        <div className={`hp-header flex flex-col items-center text-center relative z-10 ${verifiedTheme ? "vb-header" : "pt-8"}`}>
          {verifiedTheme ? <VerifiedBaddieIdentity profile={profile} /> : <PublicProfileIdentity profile={profile} viewer={viewer} />}
          <ProfileViewCounter profile={profile} />
          <ProfileCoverBanner profile={profile} dark={dark} className="hp-cover mt-4" />
          {isOwner && (
            <Link
              to="/dashboard"
              className={`hp-edit mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${dark ? "text-white border-white/25 focus-visible:ring-white" : "text-neutral-800 border-neutral-300 focus-visible:ring-neutral-800"}`}
              aria-label="Edit your profile"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit Profile
            </Link>
          )}
          {!verifiedTheme && profile.bio && (
            <p className={`hp-bio mt-3 text-[15px] max-w-[19rem] leading-relaxed ${dark ? "text-white/75" : "text-neutral-700"}`}>{profile.bio}</p>
          )}

          {(profile.location || profile.occupation || profile.website) && (
            <div className={`hp-meta mt-4 flex flex-wrap items-center justify-start gap-x-4 gap-y-1.5 text-[13px] ${verifiedTheme ? "vb-profile-meta" : dark ? "text-white/55" : "text-neutral-500"}`}>
              {profile.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {profile.location}</span>}
              {profile.occupation && <span className="flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5" /> {profile.occupation}</span>}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:opacity-80 focus:outline-none focus-visible:underline" style={{ color: theme }}>
                  <Globe className="w-3.5 h-3.5" /> Website
                </a>
              )}
            </div>
          )}

          <ProfileSocialShareBar profile={profile} url={profileUrl} />

          {/* BaddieLink is one tab of the creator's canonical profile. The other
              three open that same profile, so a visitor never loses the creator. */}
          <div className="mt-4 w-full">
            <ProfileHubTabs
              tone={dark ? "dark" : "light"}
              active="links"
              items={[
                { key: "reels", label: "Reels", icon: Play, to: `/profile/${encodeURIComponent(profile.username)}?tab=reels` },
                { key: "links", label: "BaddieLink", icon: Link2 },
                { key: "shop", label: "Shop", icon: ShoppingBag, to: `/profile/${encodeURIComponent(profile.username)}?tab=shop` },
                { key: "tap", label: "BaddieTap", icon: Nfc, to: `/profile/${encodeURIComponent(profile.username)}?tab=tap` },
              ]}
            />
          </div>
          <ProfileReelsStrip profile={profile} links={links} dark={dark} isOwner={isOwner} theme={theme} />
          <ProfileShortsSection profile={profile} dark={dark} theme={theme} />
          <ProfileLatestVideo profile={profile} dark={dark} />

          {/* Primary actions */}
          <div className={`hp-actions mt-5 w-full space-y-2.5 ${verifiedTheme ? "vb-actions" : ""}`}>
            {bookingLink && (
              <BookNowButton
                link={bookingLink}
                displayName={profile.display_name}
                theme={theme}
                onTrack={trackLinkClick}
              />
            )}
            <BaddiePageLinkCard
              username={profile.username}
              displayName={profile.display_name}
              theme={theme}
              dark={dark}
            />
            <button
              onClick={() => downloadVCard(profile, enabled)}
              className="hp-save group flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-base font-bold text-white shadow-lg transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
              style={{ background: `linear-gradient(135deg, ${theme}, ${theme}cc)`, boxShadow: `0 8px 26px ${theme}4d` }}
            >
              <Download className="h-5 w-5" /> Save Contact
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={shareProfile}
                className="hp-secondary flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                style={dark
                  ? { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff" }
                  : { background: "#fff", border: "1px solid rgba(0,0,0,0.08)", color: "#111" }}
              >
                {copied ? <Check className="h-4 w-4 text-fuchsia-400" /> : <Share2 className="h-4 w-4" />}
                {copied ? "Copied" : "Share"}
              </button>
              <button
                onClick={() => setQrOpen(true)}
                aria-label="Show profile QR code"
                className="hp-secondary flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                style={dark
                  ? { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff" }
                  : { background: "#fff", border: "1px solid rgba(0,0,0,0.08)", color: "#111" }}
              >
                <QrCode className="h-4 w-4" /> QR
              </button>
            </div>
          </div>
        </div>

        {isOwner && <ProfileOwnerTabs value={ownerView} onChange={setOwnerView} dark={dark} />}

        {isOwner && ownerView === "saved" ? <div className="mt-6"><ProfileSavedTab theme={theme} dark={dark} /></div> : <>
        <BookingSection profile={profile} dark={dark} theme={theme} />
        {orderedLive.length > 0 && <section aria-label="Live now" className={`hp-live-section mt-7 space-y-2.5 ${verifiedTheme ? "vb-live-section" : ""}`}><p className="hp-section-label">Live now</p>
          {orderedLive.map((link) => <LiveLinkCard key={link.id} link={link} dark={dark} theme={theme} onOpen={openProtectedLink} verifiedTheme={verifiedTheme} />)}
        </section>}

        {/* Prominent featured icons */}
        {featured.length > 0 && (
          <div className={`hp-featured mt-7 flex flex-wrap justify-start gap-3 ${verifiedTheme ? "vb-featured" : ""}`}>
            {featured.map((link) => (
              <a key={link.id} href={link.access_level && link.access_level !== "public" ? "#" : link.url} onClick={(e) => openProtectedLink(e, link)} target="_blank" rel="noreferrer" className="group relative isolate flex flex-col items-center gap-1.5 overflow-hidden rounded-2xl focus:outline-none">
                <span className="relative isolate w-14 h-14 overflow-hidden rounded-2xl grid place-items-center text-2xl transition group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-fuchsia-400" style={{ background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)", border: `1px solid ${theme}44` }}>
                  {!verifiedTheme && <LinkBackgroundPhoto src={link.background_image} />}
                  <span className="relative z-10">{link.custom_image ? <Image src={link.custom_image} alt="" className="w-10 h-10 rounded-xl object-cover" /> : (link.icon || "🔗")}</span>
                </span>
                {verifiedTheme && <LinkBackgroundPhoto src={link.background_image} />}
                <span className={`relative z-10 text-xs max-w-[80px] truncate ${dark ? "text-white/55" : "text-neutral-500"}`}>{link.label}</span>
              </a>
            ))}
          </div>
        )}

        {/* Links and Pro promo cards */}
        <section className="mt-4"><p className="hp-section-label">Link-in-bio</p><div className={`hp-links mt-8 ${verifiedTheme ? "vb-links flex flex-col" : profile.layout_mode === "grid" ? "grid grid-cols-2" : "flex flex-col"}`} style={{ gap: linkSpacing }}>
          {rest.map((link, index) => {
            const section = categoryLabel(link, index);
            if (link.category === "promo") {
              const promoText = hasGoodContrast("#ffffff", theme) ? "#ffffff" : "#111111";
              const isContact = link.promo_button_action === "contact";
              const handlePromo = (event) => {
                trackLinkClick(link);
                if (isContact) { event.preventDefault(); document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth", block: "start" }); }
              };
              return <div key={link.id} className={profile.layout_mode === "grid" ? "col-span-2" : ""}>
                <div className="rounded-3xl p-5 shadow-lg" style={{ background: `linear-gradient(135deg, ${theme}, ${theme}99)`, color: promoText }}>
                  <p className="text-lg font-bold leading-tight">{link.promo_headline || link.label}</p>
                  {link.promo_supporting_line && <p className="mt-1.5 text-sm opacity-80">{link.promo_supporting_line}</p>}
                  <a href={isContact ? "#contact-form" : link.promo_button_url} onClick={handlePromo} target={isContact ? undefined : "_blank"} rel={isContact ? undefined : "noreferrer"} className="mt-4 inline-flex rounded-full px-4 py-2 text-sm font-bold transition hover:scale-[1.02]" style={{ background: promoText, color: hasGoodContrast("#ffffff", theme) ? theme : "#111111" }}>
                    {link.promo_button_label || "Learn more"}
                  </a>
                </div>
              </div>;
            }
            const s = getButtonStyle(profile, verifiedTheme ? "verified_baddie" : link.button_style);
            const isCustom = profile.theme_preset === "custom" && (profile.button_bg_color || profile.button_text_color);
            const isSolid = isCustom || (link.button_style || profile.button_style) === "solid";
            const isList = profile.layout_mode === "list";
            return <div key={link.id} className="contents">
              {!verifiedTheme && section && <p className={`col-span-2 -mb-1 mt-2 px-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${dark ? "text-white/40" : "text-neutral-400"}`}>{section}</p>}
              <a href={link.access_level && link.access_level !== "public" ? "#" : link.url} onClick={(event) => openProtectedLink(event, link)} target="_blank" rel="noreferrer" style={{ ...s.style, ...(link.background_image ? { color: '#fff' } : {}) }} className={`group relative isolate flex w-full items-center gap-3 overflow-hidden px-4 py-3.5 backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${verifiedTheme ? "vb-link" : isList ? "rounded-none" : "rounded-2xl"} ${verifiedTheme ? s.className : isSolid ? s.className : `${cardBase} ${s.className}`}`}>
                <LinkBackgroundPhoto src={link.background_image} />
                {!verifiedTheme && <span className="relative z-10"><LinkIcon link={link} /></span>}
                <span className={`relative z-10 min-w-0 flex-1 ${verifiedTheme ? "text-center" : "text-left"}`}><span className="block text-[15px] font-semibold">{link.label}</span>{!verifiedTheme && isProProfile && link.subtitle && <span className="mt-0.5 block text-xs opacity-65">{link.subtitle}</span>}</span>
                {!verifiedTheme && <ArrowUpRight className="relative z-10 h-4 w-4 shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100" />}
              </a>
            </div>;
          })}
          {enabled.length === 0 && <div className={`col-span-2 rounded-2xl border py-12 text-center ${dark ? "border-white/8 bg-white/[0.02]" : "border-black/5 bg-black/[0.02]"}`}><p className={`text-sm text-muted-foreground`}>No links yet.</p></div>}
        </div></section>

        {rest18Plus.length > 0 && (
          <div className={`hp-adults mt-6 ${verifiedTheme ? "vb-adult-links" : ""}`}>
            <div className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${dark ? "border-rose-400/25 bg-rose-500/[0.07]" : "border-rose-300 bg-rose-50"}`}>
              <span className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] ${dark ? "text-rose-300" : "text-rose-600"}`}>
                <ShieldAlert className="h-4 w-4" /> 18+ links
              </span>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <span className={dark ? "text-white/60" : "text-neutral-600"}>Hide 18+ links</span>
                <Switch checked={hide18Plus} onCheckedChange={setHide18Plus} aria-label="Hide 18+ links" />
              </label>
            </div>
            {!hide18Plus && (
              <div className={`mt-3 ${profile.layout_mode === "grid" ? "grid grid-cols-2" : "flex flex-col"}`} style={{ gap: linkSpacing }}>
                {rest18Plus.map((link) => {
                  if (link.category === "promo") return null;
                  const s = getButtonStyle(profile, verifiedTheme ? "verified_baddie" : link.button_style);
                  const isCustom = profile.theme_preset === "custom" && (profile.button_bg_color || profile.button_text_color);
                  const isSolid = isCustom || (link.button_style || profile.button_style) === "solid";
                  const isList = profile.layout_mode === "list";
                  return (
                    <a key={link.id} href={link.access_level && link.access_level !== "public" ? "#" : link.url} onClick={(event) => openProtectedLink(event, link)} target="_blank" rel="noreferrer" style={{ ...s.style, ...(link.background_image ? { color: '#fff' } : {}) }} className={`group relative isolate flex w-full items-center gap-3 overflow-hidden px-4 py-3.5 backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${verifiedTheme ? "vb-link" : isList ? "rounded-none" : "rounded-2xl"} ${verifiedTheme ? s.className : isSolid ? s.className : `${cardBase} ${s.className}`}`}>
                      <LinkBackgroundPhoto src={link.background_image} />
                      {!verifiedTheme && <span className="relative z-10"><LinkIcon link={link} /></span>}
                      <span className={`relative z-10 min-w-0 flex-1 ${verifiedTheme ? "text-center" : "text-left"}`}><span className="block text-[15px] font-semibold">{link.label}</span>{!verifiedTheme && isProProfile && link.subtitle && <span className="mt-0.5 block text-xs opacity-65">{link.subtitle}</span>}</span>
                      {!verifiedTheme && <ArrowUpRight className="relative z-10 h-4 w-4 shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100" />}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <CreatorPortfolio items={portfolio} theme={theme} dark={dark} isOwner={isOwner} />

        <BaddiePageMedia profile={profile} theme={theme} dark={dark} />
        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section className="hp-testimonials mt-9">
            <p className={`mb-3 text-[11px] uppercase tracking-[0.18em] font-semibold ${dark ? "text-white/40" : "text-neutral-400"}`}>Kind words</p>
            <div className="space-y-3">
              {testimonials.map((review) => {
                const srcOk = review.source_url && isValidPublicUrl(review.source_url);
                const dateStr = review.review_date ? new Date(review.review_date).toLocaleDateString(undefined, { year: "numeric", month: "short" }) : "";
                return (
                  <figure key={review.id} className={`rounded-2xl p-5 text-left ${dark ? "bg-white/[0.05] border border-white/10" : "bg-white border border-black/[0.06] shadow-sm"}`}>
                    <blockquote className="text-sm leading-relaxed">&ldquo;{review.quote}&rdquo;</blockquote>
                    <figcaption className={`mt-3 text-sm font-semibold ${dark ? "text-white/70" : "text-neutral-600"}`}>
                      — {review.name}{review.role && <span className="font-normal">, {review.role}</span>}{dateStr && <span className="font-normal opacity-60"> · {dateStr}</span>}
                    </figcaption>
                    {srcOk && <a href={review.source_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 inline-flex items-center gap-1 text-xs hover:underline focus:outline-none focus-visible:underline" style={{ color: theme }}>{review.source_label || "View source"} <ExternalLink className="w-3 h-3" /></a>}
                  </figure>
                );
              })}
            </div>
          </section>
        )}

        {/* Visitor lead form — below identity and links */}
        {profile.show_contact_form !== false && (
          <div id="contact-form" className="hp-contact mt-9">
            <VisitorContactForm profile={profile} links={enabled} dark={dark} theme={theme} />
          </div>
        )}

        {/* AI Profile Receptionist — Premium owners only, and only when the
            owner switched it on. Answers come from approved profile facts and
            every answer can be reported for human review. */}
        {assistant?.available && (
          <div className="hp-ai"><ProfileReceptionist profile={profile} assistant={assistant} dark={dark} theme={theme} /></div>
        )}

        {/* Own-brand footer (CTA + Report / Privacy / Terms / Explore / About / More) */}
        <ProfileFooter profile={profile} theme={theme} />
        </>}
      </div>

      <PublicProfileQr open={qrOpen} onClose={() => setQrOpen(false)} url={profileUrl} displayName={profile.display_name} />
    </div>
  );
}