import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ShieldCheck, Lock, MapPin, Briefcase, Globe, ArrowUpRight } from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/baddieServices";
import { getFontFamily, getBackgroundStyle, getButtonStyle, getAnimationClass } from "@/lib/profileTheme";

export default function BaddieProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState("");
  const [viewer, setViewer] = useState(null);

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
        const lk = await base44.entities.BaddieLink.filter({ profile_id: p.id }, "order", 200);
        setLinks(lk);
      } catch (e) {
        setProfile(false);
      } finally {
        setLoading(false);
      }
    })();
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white">
        <div className="w-8 h-8 border-2 border-fuchsia-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (profile === false) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white text-center px-6">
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
    return <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white text-center px-6"><div><div className="text-5xl mb-4">⏸</div><h1 className="text-2xl font-bold">Profile paused</h1><p className="text-white/50 mt-2">This Baddie Page is temporarily unavailable.</p><Link to="/" className="inline-block mt-6 text-sm text-fuchsia-400">Back home</Link></div></div>;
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

  const openProtectedLink = (e, link) => {
    if (!link.access_level || link.access_level === "public") return;
    e.preventDefault();
    if (link.access_level === "subscriber") {
      if ((link.subscriber_emails || []).includes(viewer?.email?.toLowerCase())) window.open(link.url, "_blank", "noopener,noreferrer");
      else alert("This link is for approved subscribers only.");
      return;
    }
    const entered = window.prompt("Enter the password for this VIP link");
    if (entered === link.access_password) window.open(link.url, "_blank", "noopener,noreferrer");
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
  const subClass = dark ? "text-white/50" : "text-neutral-500";
  const metaClass = dark ? "text-white/50" : "text-neutral-500";
  const catClass = dark ? "text-white/30" : "text-neutral-400";

  let pageStyle = bg.style;
  if (!profile.background_type || profile.background_type === "none") {
    pageStyle = dark
      ? { background: `linear-gradient(180deg, ${theme}33, #0b0b12 60%)` }
      : { background: `linear-gradient(180deg, ${theme}22, #ffffff 60%)` };
  }

  const LinkIcon = ({ link }) =>
    link.custom_image ? (
      <img src={link.custom_image} alt="" className="w-9 h-9 rounded-xl object-cover shrink-0" />
    ) : (
      <span className="w-9 h-9 rounded-xl grid place-items-center text-lg shrink-0" style={{ background: `${theme}22` }}>
        {link.icon || "🔗"}
      </span>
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

      <div className={`max-w-md mx-auto px-5 py-10 ${anim}`}>
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 grid place-items-center text-3xl font-bold" style={{ background: `linear-gradient(135deg, ${theme}, ${theme}aa)`, boxShadow: dark ? "0 0 0 4px rgba(255,255,255,0.1)" : "0 0 0 4px rgba(0,0,0,0.06)" }}>
            {profile.photo_url ? <img src={profile.photo_url} alt={profile.display_name} className="w-full h-full object-cover" /> : profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-4 text-2xl font-bold flex items-center gap-1.5">
            {profile.display_name}
            {profile.verified && <ShieldCheck className="w-5 h-5" style={{ color: theme }} />}
          </h1>
          <p className={subClass + " text-sm"}>@{profile.username}</p>
          {profile.bio && <p className={`mt-3 text-sm max-w-xs ${dark ? "text-white/70" : "text-neutral-600"}`}>{profile.bio}</p>}
          <div className={`mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs ${metaClass}`}>
            {profile.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {profile.location}</span>}
            {profile.occupation && <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {profile.occupation}</span>}
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:opacity-70" style={{ color: theme }}>
                <Globe className="w-3 h-3" /> Website
              </a>
            )}
          </div>
        </div>

        {/* Prominent featured icons */}
        {featured.length > 0 && (
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {featured.map((link) => (
              <a key={link.id} href={link.url} target="_blank" rel="noreferrer" className="group flex flex-col items-center gap-1.5">
                <span className="w-14 h-14 rounded-2xl grid place-items-center text-2xl transition hover:scale-105" style={{ background: dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.05)", border: `1px solid ${theme}40` }}>
                  {link.custom_image ? <img src={link.custom_image} alt="" className="w-full h-full rounded-2xl object-cover" /> : (link.icon || "🔗")}
                </span>
                <span className={`text-[10px] max-w-[64px] truncate ${subClass}`}>{link.label}</span>
              </a>
            ))}
          </div>
        )}

        {/* Links */}
        <div className="mt-8 space-y-6">
          {orderedCats.map((cat) => (
            <div key={cat}>
              {cat !== "profile" && (
                <p className={`text-[11px] uppercase tracking-widest mb-2 px-1 ${catClass}`}>{CATEGORY_LABELS[cat]}</p>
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
                      className={`group flex items-center gap-3 w-full px-4 py-3.5 backdrop-blur transition hover:opacity-90 ${isList ? "rounded-none" : "rounded-2xl"} ${s.className}`}
                    >
                      <LinkIcon link={link} />
                      <span className="font-medium text-sm flex-1 text-left">{link.label}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-40 group-hover:opacity-90 transition" />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
          {enabled.length === 0 && (
            <p className={`text-center text-sm py-10 ${subClass}`}>No links yet.</p>
          )}
        </div>

        <div className="mt-10 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs hover:opacity-70" style={{ color: dark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)" }}>
            <span className="font-bold">Baddie.Card</span> · get yours
          </Link>
        </div>
      </div>
    </div>
  );
}