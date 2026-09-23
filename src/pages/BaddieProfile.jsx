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
]);
import { base44 } from "@/api/base44Client";
import { ShieldCheck, Lock, MapPin, Briefcase, Globe, ArrowUpRight, ExternalLink, Share2, Check, Copy } from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/baddieServices";
import { getFontFamily, getBackgroundStyle, getButtonStyle, getAnimationClass } from "@/lib/profileTheme";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";
import ExchangeContact from "@/components/ExchangeContact";

const isValidPublicUrl = (u) => {
  if (!u) return false;
  try { const url = new URL(u); return ["http:", "https:", "mailto:"].includes(url.protocol); }
  catch { return false; }
};

export default function BaddieProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState("");
  const [viewer, setViewer] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const found = await base44.entities.BaddieProfile.filter({ username });
        if (!found.length) { setProfile(false); return; }
        const p = found[0];
        setProfile(p);
        const currentViewer = await base44.auth.me().catch(() => null);
        setViewer(currentViewer);
        const visibility = p.visibility || (p.is_private ? "private" : "public");
        const isOwner = currentViewer?.id === p.created_by_id;
        const isApproved = (p.approved_emails || []).includes(currentViewer?.email?.toLowerCase());
        if (visibility === "public" || isOwner || isApproved) setUnlocked(true);
        if (visibility === "public" && !isOwner) {
          base44.entities.ProfileVisit.create({
            profile_id: p.id,
            owner_id: p.created_by_id,
            referrer: document.referrer || "direct",
          }).catch(() => {});
        }
        const [lk, reviews] = await Promise.all([
          base44.entities.BaddieLink.filter({ profile_id: p.id }, "order", 200),
          base44.entities.Testimonial.filter({ profile_id: p.id, pinned: true }, "order", 50),
        ]);
        setLinks(lk);
        setTestimonials(reviews.filter((r) => r.status !== "draft"));
      } catch (e) {
        setProfile(false);
      } finally {
        setLoading(false);
      }
    })();
  }, [username]);

  useEffect(() => {
    if (!profile || profile === false || !unlocked) return;
    const canonical = `${window.location.origin}/${profile.username}`;
    let link = document.querySelector("link[rel='canonical']");
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = canonical;
    let og = document.querySelector("meta[property='og:url']");
    if (!og) { og = document.createElement("meta"); og.setAttribute("property", "og:url"); document.head.appendChild(og); }
    og.setAttribute("content", canonical);
  }, [profile, unlocked]);

  useEffect(() => {
    if (!profile || profile === false) return;
    const defaultTitle = document.title;
    document.title = profile.display_name ? `@${profile.username} · ${profile.display_name}` : `@${profile.username}`;
    return () => { document.title = defaultTitle; };
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#14141c] text-white">
        <div className="w-8 h-8 border-2 border-fuchsia-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Reserved pathnames (e.g. /pricing) must not be treated as usernames.
  if (RESERVED_USERNAMES.has((username || "").toLowerCase())) {
    return <PageNotFound />;
  }

  if (profile === false) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#14141c] text-white text-center px-6">
        <div>
          <div className="text-6xl mb-4">🥲</div>
          <h1 className="text-2xl font-bold">No Baddie here yet</h1>
          <p className="text-white/50 mt-2">The profile <span className="text-fuchsia-400">@{username}</span> doesn't exist.</p>
          <Link to="/" className="inline-block mt-6 text-sm text-fuchsia-400 hover:underline">← Back home</Link>
        </div>
      </div>
    );
  }

  const visibility = profile.visibility || (profile.is_private ? "private" : "public");
  const isOwner = viewer?.id === profile.created_by_id;

  if (visibility === "paused" && !isOwner) {
    return <div className="min-h-screen grid place-items-center bg-[#14141c] text-white text-center px-6"><div><div className="text-5xl mb-4">⏸</div><h1 className="text-2xl font-bold">Profile paused</h1><p className="text-white/50 mt-2">This Baddie Page is temporarily unavailable.</p><Link to="/" className="inline-block mt-6 text-sm text-fuchsia-400">Back home</Link></div></div>;
  }

  // Private gate
  if (visibility === "private" && !unlocked) {
    return (
      <div className="min-h-screen grid place-items-center text-white px-6" style={{ background: `linear-gradient(180deg, ${profile.theme_color}22, #0b0b12)` }}>
        <div className="w-full max-w-sm text-center">
          <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-2xl font-bold ring-4 ring-white/10">
            {profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-4 text-xl font-bold flex items-center justify-center gap-1.5">
            {profile.display_name} <Lock className="w-4 h-4 text-white/40" />
          </h1>
          <p className="text-white/50 text-sm mt-1">This profile is private. Sign in with an approved email{profile.profile_password ? " or enter the password" : ""}.</p>
          {!viewer && <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="mt-5 w-full py-3 rounded-xl border border-white/15 font-semibold">Sign in to request access</button>}
          {profile.profile_password && <form
            className="mt-6 space-y-3"
            onSubmit={(e) => { e.preventDefault(); if (pwInput === profile.profile_password) { setUnlocked(true); setPwError(""); } else { setPwError("Wrong password"); } }}
          >
            <input
              type="password"
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
              placeholder="Password"
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-fuchsia-500"
            />
            {pwError && <p className="text-red-400 text-sm">{pwError}</p>}
            <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 font-semibold">Unlock</button>
          </form>}
        </div>
      </div>
    );
  }

  const copyProfileUrl = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareProfile = async () => {
    const url = window.location.href;
    const shareData = { title: profile.display_name, text: `Check out ${profile.display_name}'s BaddieTap profile`, url };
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

  const enabled = links.filter((l) => l.enabled);
  const featured = enabled.filter((l) => l.featured);
  const rest = enabled.filter((l) => !l.featured);
  const grouped = rest.reduce((acc, l) => {
    (acc[l.category] = acc[l.category] || []).push(l);
    return acc;
  }, {});
  const orderedCats = CATEGORY_ORDER.filter((c) => grouped[c]);

  const bg = getBackgroundStyle(profile);
  const font = getFontFamily(profile);
  const anim = getAnimationClass(profile);
  const theme = profile.theme_color || "#ec4899";
  const dark = profile.dark_mode !== false;
  const textClass = dark ? "text-white" : "text-neutral-900";
  const subClass = dark ? "text-white/75" : "text-neutral-600";
  const metaClass = dark ? "text-white/70" : "text-neutral-600";
  const catClass = dark ? "text-white/65" : "text-neutral-500";

  let pageStyle = bg.style;
  if (!profile.background_type || profile.background_type === "none") {
    pageStyle = dark
      ? { background: `linear-gradient(180deg, ${theme}26, #14141c 60%)` }
      : { background: `linear-gradient(180deg, ${theme}22, #ffffff 60%)` };
  }

  const LinkIcon = ({ link }) =>
    link.custom_image ? (
      <img src={link.custom_image} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />
    ) : (
      <ServiceBadge link={link} size={40} />
    );

  const linkListClass =
    profile.layout_mode === "grid" ? "grid grid-cols-2 gap-2.5" : "space-y-2.5";

  return (
    <div className={`min-h-screen relative ${textClass}`} style={{ fontFamily: font, ...pageStyle }}>
      {bg.hasMedia && (
        <div className="absolute inset-0 -z-10">
          {bg.isVideo ? (
            <video src={bg.media} autoPlay muted loop playsInline className="w-full h-full object-cover" />
          ) : (
            <img src={bg.media} alt="" className="w-full h-full object-cover" />
          )}
          <div className={`absolute inset-0 ${bg.overlay}`} />
        </div>
      )}

      <div className={`max-w-md mx-auto px-5 pb-12 ${anim}`}>
        {/* Cover banner + overlapping avatar */}
        {profile.cover_url ? (
          <div className="relative -mx-5 h-36 sm:h-44 overflow-hidden">
            <img src={profile.cover_url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 40%, ${dark ? "#0b0b12" : "#ffffff"} 100%)` }} />
          </div>
        ) : (
          <div className="relative -mx-5 h-28 overflow-hidden" style={{ background: `linear-gradient(135deg, ${theme}, ${theme}77)` }}>
            <div className="absolute inset-0 opacity-30" style={{ background: "radial-gradient(circle at 30% 20%, #fff8, transparent 50%)" }} />
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col items-center text-center -mt-12">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 grid place-items-center text-3xl font-bold" style={{ background: `linear-gradient(135deg, ${theme}, ${theme}aa)`, boxShadow: dark ? "0 0 0 4px rgba(255,255,255,0.1)" : "0 0 0 4px rgba(0,0,0,0.06)" }}>
            {profile.photo_url ? <img src={profile.photo_url} alt={profile.display_name} className="w-full h-full object-cover" /> : profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-3 text-3xl font-bold flex items-center gap-1.5">
            {profile.display_name}
            {profile.verified && <ShieldCheck className="w-6 h-6" style={{ color: theme }} />}
          </h1>
          <p className={subClass + " text-base"}>@{profile.username}</p>
          {profile.bio && <p className={`mt-3 text-base max-w-xs leading-relaxed ${dark ? "text-white/80" : "text-neutral-700"}`}>{profile.bio}</p>}
          <div className="mt-4 flex items-center gap-2">
            <button onClick={copyProfileUrl} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 ${dark ? "border-white/15 bg-white/10" : "border-black/10 bg-white/70"}`}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy URL"}
            </button>
            <button onClick={shareProfile} aria-label="Share profile" className={`inline-flex items-center justify-center rounded-full border p-2.5 transition hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 ${dark ? "border-white/15 bg-white/10" : "border-black/10 bg-white/70"}`}>
              <Share2 className="h-4 w-4" />
            </button>
          </div>
          <div className={`mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm ${metaClass}`}>
            {profile.location && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {profile.location}</span>}
            {profile.occupation && <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> {profile.occupation}</span>}
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:opacity-80 focus:outline-none focus-visible:underline" style={{ color: theme }}>
                <Globe className="w-4 h-4" /> Website
              </a>
            )}
          </div>
          <div className="mt-5 w-full">
            <ExchangeContact profile={profile} links={enabled} dark={dark} theme={theme} />
          </div>
        </div>

        {/* Prominent featured icons */}
        {featured.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {featured.map((link) => (
              <a key={link.id} href={link.access_level && link.access_level !== "public" ? "#" : link.url} onClick={(e) => openProtectedLink(e, link)} target="_blank" rel="noreferrer" className="group flex flex-col items-center gap-1.5">
                <span className="w-14 h-14 rounded-2xl grid place-items-center text-2xl transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400" style={{ background: dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.05)", border: `1px solid ${theme}55` }}>
                  {link.custom_image ? <img src={link.custom_image} alt="" className="w-full h-full rounded-2xl object-cover" /> : (link.icon || "🔗")}
                </span>
                <span className={`text-sm max-w-[80px] truncate ${subClass}`}>{link.label}</span>
              </a>
            ))}
          </div>
        )}

        {/* Links */}
        <div className="mt-10 space-y-7">
          {orderedCats.map((cat) => (
            <div key={cat}>
              {cat !== "profile" && (
                <p className={`text-xs uppercase tracking-widest mb-3 px-1 ${catClass}`}>{CATEGORY_LABELS[cat]}</p>
              )}
              <div className={linkListClass}>
                {grouped[cat].map((link) => {
                  const s = getButtonStyle(profile, link.button_style);
                  const isList = profile.layout_mode === "list";
                  return (
                    <a
                      key={link.id}
                      href={link.access_level && link.access_level !== "public" ? "#" : link.url}
                      onClick={(e) => openProtectedLink(e, link)}
                      target="_blank"
                      rel="noreferrer"
                      style={s.style}
                      className={`group flex items-center gap-3 w-full px-4 py-4 backdrop-blur transition focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent hover:brightness-110 ${isList ? "rounded-none" : "rounded-2xl"} ${s.className}`}
                    >
                      <LinkIcon link={link} />
                      <span className="font-semibold text-base flex-1 text-left">{link.label}</span>
                      <ArrowUpRight className="w-5 h-5 opacity-60 group-hover:opacity-100 transition" />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
          {enabled.length === 0 && (
            <p className={`text-center text-base py-10 ${subClass}`}>No links yet.</p>
          )}
        </div>

        {testimonials.length > 0 && <section className="mt-10">
          <p className={`mb-3 text-xs uppercase tracking-widest ${catClass}`}>Kind words</p>
          <div className="space-y-3">{testimonials.map((review) => {
            const srcOk = review.source_url && isValidPublicUrl(review.source_url);
            const dateStr = review.review_date ? new Date(review.review_date).toLocaleDateString(undefined, { year: "numeric", month: "short" }) : "";
            return (
              <figure key={review.id} className={`rounded-2xl p-5 text-left ${dark ? "bg-white/10" : "bg-black/5"}`}>
                <blockquote className="text-sm leading-relaxed">&ldquo;{review.quote}&rdquo;</blockquote>
                <figcaption className={`mt-3 text-sm font-semibold ${subClass}`}>
                  — {review.name}{review.role && <span className="font-normal">, {review.role}</span>}{dateStr && <span className="font-normal opacity-60"> · {dateStr}</span>}
                </figcaption>
                {srcOk && <a href={review.source_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 inline-flex items-center gap-1 text-xs hover:underline" style={{ color: theme }}>{review.source_label || "View source"} <ExternalLink className="w-3 h-3" /></a>}
              </figure>
            );
          })}</div>
        </section>}

        <div className="mt-10 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm hover:opacity-80 focus:outline-none focus-visible:underline" style={{ color: dark ? "rgba(255,255,255,0.65)" : "rgba(0,0,0,0.55)" }}>
            <span className="font-bold">BaddieTap</span> · get yours
          </Link>
        </div>
      </div>
    </div>
  );
}