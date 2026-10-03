import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import PageNotFound from "@/lib/PageNotFound";

// Reserved pathnames that must never resolve to a username profile.
// These render a real 404 instead of "the profile @pricing doesn't exist".
const RESERVED_USERNAMES = new Set([
  "pricing", "dashboard", "admin", "login", "register", "forgot-password",
  "reset-password", "order", "t", "api", "settings", "account", "billing",
  "cards", "analytics", "help", "support", "about", "terms", "privacy",
  "contact", "blog", "search", "oauthconsent", "europe",
]);
import { base44 } from "@/api/base44Client";
import { ShieldCheck, Lock, MapPin, Briefcase, Globe, ArrowUpRight, ExternalLink, Share2, QrCode, Check, Download, UserPlus, Pencil, ShieldAlert } from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/baddieServices";
import { getFontFamily, getBackgroundStyle, getButtonStyle, getAnimationClass, getAvatarBorderStyle, getCoverOverlayStyle, hasGoodContrast } from "@/lib/profileTheme";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";
import { downloadVCard } from "@/lib/vcard";
import VisitorContactForm from "@/components/VisitorContactForm";
import AgeGateInterstitial from "@/components/AgeGateInterstitial";
import PublicProfileQr from "@/components/PublicProfileQr";
import FollowButton from "@/components/FollowButton";
import AdultsOnlyOverlay from "@/components/AdultsOnlyOverlay";
import { Switch } from "@/components/ui/switch";
import { detectPlatform, detectDevice } from "@/lib/platforms";
import { smartOrderLinks } from "@/lib/smartOrder";
import LiveLinkCard from "@/components/LiveLinkCard";
import BaddiePageMedia from '@/components/BaddiePageMedia';
import ProfileShortsSection from "@/components/shorts/ProfileShortsSection";
import { Image } from '@/components/ui/image';
import VerifiedBaddieIdentity from '@/components/VerifiedBaddieIdentity';
import LinkBackgroundPhoto from '@/components/LinkBackgroundPhoto';
import '@/components/verifiedBaddie.css';
import { profileUrl as buildProfileUrl } from "@/lib/profileUrl";

const isValidPublicUrl = (u) => {
  if (!u) return false;
  try { const url = new URL(u); return ["http:", "https:", "mailto:"].includes(url.protocol); }
  catch { return false; }
};

export default function BaddieProfile() {
  const { username: rawUsername } = useParams();
  // Supports both /@username (canonical) and legacy /username links.
  const username = (rawUsername || "").replace(/^@/, "");
  const [linkCounts, setLinkCounts] = useState({});
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState("");
  const [viewer, setViewer] = useState(null);
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [ageGate, setAgeGate] = useState(null);
  const [hide18Plus, setHide18Plus] = useState(false);
  const [adultsUnlocked, setAdultsUnlocked] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const visitSource = new URLSearchParams(window.location.search).get("source");
        const token = localStorage.getItem(`baddie_age_token_${username}`) || "";
        const res = await base44.functions.invoke("getPublicProfile", {
          username,
          age_token: token,
          source: ["nfc", "qr"].includes(visitSource) ? visitSource : "direct",
          device_type: detectDevice(),
          referrer: document.referrer || "direct",
        });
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
          setUnlocked(false);
          return;
        }
        setAgeGate(null);
        setProfile(data.profile);
        setLinks(data.links || []);
        setTestimonials(data.testimonials || []);
        setUnlocked(true);
        const currentViewer = await base44.auth.me().catch(() => null);
        setViewer(currentViewer);
        if (data.profile.smart_links) {
          base44.functions.invoke("getLinkRanking", { profile_id: data.profile.id })
            .then((r) => setLinkCounts(r.data?.counts || {}))
            .catch(() => setLinkCounts({}));
        }
      } catch (e) {
        setProfile(false);
      } finally {
        setLoading(false);
      }
    })();
  }, [username]);

  useEffect(() => {
    if (!profile || profile === false || !unlocked) return;
    const canonical = buildProfileUrl(profile.username);
    let link = document.querySelector("link[rel='canonical']");
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = canonical;
    let og = document.querySelector("meta[property='og:url']");
    if (!og) { og = document.createElement("meta"); og.setAttribute("property", "og:url"); document.head.appendChild(og); }
    og.setAttribute("content", canonical);
  }, [profile, unlocked]);

  useEffect(() => {
    if (!profile || profile === false) return;
    if (ageGate?.restricted && ageGate?.is_age_restricted) return;
    const defaultTitle = document.title;
    const previousOgTitle = document.querySelector("meta[property='og:title']")?.content;
    const previousTwitterTitle = document.querySelector("meta[name='twitter:title']")?.content;
    const profileTitle = `${profile.display_name || profile.username} | Baddie Profile @${profile.username}`;
    const setMeta = (selector, attributes) => {
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement("meta");
        Object.entries(attributes).forEach(([key, value]) => tag.setAttribute(key, value));
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", profileTitle);
    };

    document.title = profileTitle;
    setMeta("meta[property='og:title']", { property: "og:title" });
    setMeta("meta[name='twitter:title']", { name: "twitter:title" });
    return () => {
      document.title = defaultTitle;
      if (previousOgTitle) document.querySelector("meta[property='og:title']")?.setAttribute("content", previousOgTitle);
      if (previousTwitterTitle) document.querySelector("meta[name='twitter:title']")?.setAttribute("content", previousTwitterTitle);
    };
  }, [profile, ageGate]);

  useEffect(() => {
    const restricted = ageGate?.restricted && ageGate?.is_age_restricted;
    let robots = document.querySelector("meta[name='robots']");
    if (!robots) { robots = document.createElement("meta"); robots.setAttribute("name", "robots"); document.head.appendChild(robots); }
    robots.setAttribute("content", restricted ? "noindex,nofollow,noarchive" : "index,follow");
    if (restricted) {
      document.title = "Age-restricted content · BaddieLink";
      const ogTitle = document.querySelector("meta[property='og:title']");
      if (ogTitle) ogTitle.setAttribute("content", "Age-restricted content");
    }
  }, [ageGate, unlocked]);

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
    return (
      <div className="min-h-screen grid place-items-center text-white px-6" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${(ageGate.profile.theme_color || "#ec4899")}22, transparent 60%), linear-gradient(180deg,#0c0c14,#07070b)` }}>
        <div className="w-full max-w-sm text-center">
          <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-2xl font-bold ring-4 ring-white/10 shadow-lg shadow-fuchsia-500/20">
            {ageGate.profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-4 text-xl font-bold flex items-center justify-center gap-1.5">
            {ageGate.profile.display_name} <Lock className="w-4 h-4 text-white/40" />
          </h1>
          <p className="text-white/50 text-sm mt-1">This profile is private. Sign in with an approved email to view it.</p>
          {!viewer && <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="mt-5 w-full py-3 rounded-xl border border-white/15 font-semibold transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">Sign in to request access</button>}
        </div>
      </div>
    );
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

  // Private gate
  if (visibility === "private" && !unlocked) {
    return (
      <div className="min-h-screen grid place-items-center text-white px-6" style={{ background: `radial-gradient(120% 80% at 50% 0%, ${profile.theme_color || "#ec4899"}22, transparent 60%), linear-gradient(180deg,#0c0c14,#07070b)` }}>
        <div className="w-full max-w-sm text-center">
          <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-2xl font-bold ring-4 ring-white/10 shadow-lg shadow-fuchsia-500/20">
            {profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-4 text-xl font-bold flex items-center justify-center gap-1.5">
            {profile.display_name} <Lock className="w-4 h-4 text-white/40" />
          </h1>
          <p className="text-white/50 text-sm mt-1">This profile is private. Sign in with an approved email{profile.profile_password ? " or enter the password" : ""}.</p>
          {!viewer && <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="mt-5 w-full py-3 rounded-xl border border-white/15 font-semibold transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">Sign in to request access</button>}
          {profile.profile_password && <form
            className="mt-6 space-y-3"
            onSubmit={(e) => { e.preventDefault(); if (pwInput === profile.profile_password) { setUnlocked(true); setPwError(""); } else { setPwError("Wrong password"); } }}
          >
            <input
              type="password"
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-fuchsia-500 focus-visible:ring-2 focus-visible:ring-fuchsia-400"
            />
            {pwError && <p className="text-red-400 text-sm">{pwError}</p>}
            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 font-semibold transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400">Unlock</button>
          </form>}
        </div>
      </div>
    );
  }

  if (profile.adults_only && !adultsUnlocked) {
    return <AdultsOnlyOverlay profile={profile} onEnter={() => { sessionStorage.setItem(`baddie_adults_ok_${profile.id}`, "1"); setAdultsUnlocked(true); }} onLeave={() => { window.location.href = "/"; }} />;
  }

  const profileUrl = buildProfileUrl(profile.username);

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

  const openProtectedLink = (e, link) => {
    if (!link.access_level || link.access_level === "public") { trackLinkClick(link); return; }
    e.preventDefault();
    if (link.access_level === "subscriber") {
      if ((link.subscriber_emails || []).includes(viewer?.email?.toLowerCase())) { trackLinkClick(link); window.open(link.url, "_blank", "noopener,noreferrer"); }
      else alert("This link is for approved subscribers only.");
      return;
    }
    const entered = window.prompt("Enter the password for this VIP link");
    if (entered === link.access_password) { trackLinkClick(link); window.open(link.url, "_blank", "noopener,noreferrer"); }
    else if (entered !== null) alert("Incorrect password.");
  };

  const isProProfile = profile.is_pro || ["pro", "vip"].includes(profile.subscription_plan) || profile.membership_comped;
  const enabled = links.filter((link) => link.enabled && (isProProfile || link.category !== "promo"));
  const live = enabled.filter((link) => link.is_live && link.category !== "promo");
  const orderedLive = profile.smart_links ? smartOrderLinks(live, linkCounts) : live;
  const featured = enabled.filter((link) => link.featured && !link.is_live && link.category !== "promo");
  const manualRest = enabled.filter((link) => !link.featured && !link.is_live);
  const restAll = profile.smart_links ? smartOrderLinks(manualRest, linkCounts) : manualRest;
  const rest = restAll.filter((link) => !link.is_18_plus);
  const rest18Plus = restAll.filter((link) => link.is_18_plus);
  const categoryLabel = (link, index) => {
    if (profile.smart_links || link.category === "promo" || link.category === "profile") return null;
    const previous = rest[index - 1];
    return previous?.category === link.category ? null : CATEGORY_LABELS[link.category];
  };

  const bg = getBackgroundStyle(profile);
  const font = getFontFamily(profile);
  const anim = getAnimationClass(profile);
  const theme = profile.theme_color || "#ec4899";
  const dark = profile.dark_mode !== false;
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


  return (
    <div className={`min-h-screen relative ${verifiedTheme ? "vb-page" : dark ? "text-white" : "text-neutral-900"}`} style={{ fontFamily: font, ...pageStyle, ...(verifiedTheme ? { background: "#000" } : {}) }}>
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

      {profile.cover_url && (
        <div className="relative mx-auto h-36 w-full max-w-md overflow-hidden sm:h-44">
          <Image src={profile.cover_url} alt={`${profile.display_name || profile.username} cover banner`} className="h-full w-full" focalPointY={0} />
          <div className="absolute inset-0" style={getCoverOverlayStyle(profile, dark)} />
        </div>
      )}

      <div className={`max-w-md mx-auto px-5 pb-14 relative ${anim} ${verifiedTheme ? "vb-shell" : ""}`} style={verifiedTheme || profile.cover_url ? undefined : { paddingTop: "env(safe-area-inset-top)" }}>
        <div className={verifiedTheme ? "vb-follow mb-4 flex justify-end" : "absolute right-4 top-4 z-30"}>
          <FollowButton profile={profile} viewer={viewer} />
        </div>
        {/* Default cover when no banner is uploaded */}
        {!verifiedTheme && !profile.cover_url && (
          <div className="relative -mx-5 h-32 overflow-hidden" style={{ background: `linear-gradient(135deg, ${theme}, ${theme}66)` }}>
            <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(circle at 25% 15%, #ffffff66, transparent 55%)" }} />
            <div className="absolute inset-0" style={getCoverOverlayStyle(profile, dark)} />
          </div>
        )}

        {/* Header / identity */}
        <div className={`flex flex-col items-center text-center relative z-10 ${verifiedTheme ? "vb-header" : "-mt-12"}`}>
          {verifiedTheme ? <VerifiedBaddieIdentity profile={profile} /> : <>
          <div
            className="w-24 h-24 rounded-full overflow-hidden grid place-items-center text-3xl font-bold text-white"
            style={{
              background: `linear-gradient(135deg, ${theme}, ${theme}aa)`,
              boxShadow: [dark ? "0 8px 30px rgba(0,0,0,0.45)" : "0 8px 24px rgba(0,0,0,0.12)", getAvatarBorderStyle(profile).ring].filter(Boolean).join(", "),
            }}
          >
            {profile.photo_url ? <Image src={profile.photo_url} alt={profile.display_name} className="w-full h-full object-cover" /> : profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-3.5 text-[26px] leading-tight font-bold tracking-tight flex items-center gap-1.5">
            {profile.display_name}
            {profile.verified && <ShieldCheck className="w-5 h-5 shrink-0" style={{ color: theme }} aria-label="Verified" />}
            <button onClick={() => setQrOpen(true)} aria-label="Show profile QR code" className={`ml-0.5 grid place-items-center rounded-full p-1 transition hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 ${dark ? "bg-white/5 text-white/70" : "bg-black/5 text-neutral-600"}`}>
              <QrCode className="w-4 h-4" />
            </button>
          </h1>
          <p className={`text-sm font-medium ${dark ? "text-white/45" : "text-neutral-500"}`}>@{profile.username}</p>
          </>}
          {isOwner && (
            <Link
              to="/dashboard"
              className={`mt-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${dark ? "text-white border-white/25 focus-visible:ring-white" : "text-neutral-800 border-neutral-300 focus-visible:ring-neutral-800"}`}
              aria-label="Edit your profile"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit Profile
            </Link>
          )}
          {viewer?.role === "admin" && profile.created_by_id && <p className={`mt-1 break-all font-mono text-xs ${dark ? "text-white/45" : "text-neutral-500"}`}>User ID: {profile.created_by_id}</p>}
          {!verifiedTheme && profile.bio && (
            <p className={`mt-3 text-[15px] max-w-[19rem] leading-relaxed ${dark ? "text-white/75" : "text-neutral-700"}`}>{profile.bio}</p>
          )}

          {(profile.location || profile.occupation || profile.website) && (
            <div className={`mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[13px] ${verifiedTheme ? "vb-profile-meta" : dark ? "text-white/55" : "text-neutral-500"}`}>
              {profile.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {profile.location}</span>}
              {profile.occupation && <span className="flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5" /> {profile.occupation}</span>}
              {profile.website && (
                <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:opacity-80 focus:outline-none focus-visible:underline" style={{ color: theme }}>
                  <Globe className="w-3.5 h-3.5" /> Website
                </a>
              )}
            </div>
          )}

          {/* Primary actions */}
          <div className={`mt-5 w-full space-y-2.5 ${verifiedTheme ? "vb-actions" : ""}`}>
            <button
              onClick={() => downloadVCard(profile, enabled)}
              className="group flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-base font-bold text-white shadow-lg transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
              style={{ background: `linear-gradient(135deg, ${theme}, ${theme}cc)`, boxShadow: `0 8px 26px ${theme}4d` }}
            >
              <Download className="h-5 w-5" /> Save Contact
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={shareProfile}
                className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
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
                className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
                style={dark
                  ? { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff" }
                  : { background: "#fff", border: "1px solid rgba(0,0,0,0.08)", color: "#111" }}
              >
                <QrCode className="h-4 w-4" /> QR
              </button>
            </div>
          </div>
        </div>

        {orderedLive.length > 0 && <section aria-label="Live now" className={`mt-7 space-y-2.5 ${verifiedTheme ? "vb-live-section" : ""}`}>
          {orderedLive.map((link) => <LiveLinkCard key={link.id} link={link} dark={dark} theme={theme} onOpen={openProtectedLink} verifiedTheme={verifiedTheme} />)}
        </section>}

        {/* Prominent featured icons */}
        {featured.length > 0 && (
          <div className={`mt-7 flex flex-wrap justify-center gap-3 ${verifiedTheme ? "vb-featured" : ""}`}>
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
        <div className={`mt-8 ${verifiedTheme ? "vb-links flex flex-col" : profile.layout_mode === "grid" ? "grid grid-cols-2" : "flex flex-col"}`} style={{ gap: linkSpacing }}>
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
          {enabled.length === 0 && <div className={`col-span-2 rounded-2xl border py-12 text-center ${dark ? "border-white/8 bg-white/[0.02]" : "border-black/5 bg-black/[0.02]"}`}><p className={`text-sm ${dark ? "text-white/40" : "text-neutral-400"}`}>No links yet.</p></div>}
        </div>

        {rest18Plus.length > 0 && (
          <div className={`mt-6 ${verifiedTheme ? "vb-adult-links" : ""}`}>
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

        <ProfileShortsSection profile={profile} dark={dark} theme={theme} />

        <BaddiePageMedia profile={profile} theme={theme} dark={dark} />
        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section className="mt-9">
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
          <div id="contact-form" className="mt-9">
            <VisitorContactForm profile={profile} dark={dark} theme={theme} />
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs hover:opacity-80 focus:outline-none focus-visible:underline" style={{ color: dark ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.4)" }}>
            <span className="font-bold tracking-tight">BaddieLink</span> · get yours
          </Link>
        </div>
      </div>

      <PublicProfileQr open={qrOpen} onClose={() => setQrOpen(false)} url={profileUrl} displayName={profile.display_name} />
    </div>
  );
}