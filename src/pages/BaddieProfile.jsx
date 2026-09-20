import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ShieldCheck, Lock, MapPin, Briefcase, Globe, ArrowUpRight } from "lucide-react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/baddieServices";

export default function BaddieProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const found = await base44.entities.BaddieProfile.filter({ username });
        if (!found.length) { setProfile(false); return; }
        const p = found[0];
        setProfile(p);
        if (!p.is_private) setUnlocked(true);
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

  // Private gate
  if (profile.is_private && !unlocked) {
    return (
      <div className="min-h-screen grid place-items-center bg-[#0b0b12] text-white px-6" style={{ background: `linear-gradient(180deg, ${profile.theme_color}22, #0b0b12)` }}>
        <div className="w-full max-w-sm text-center">
          <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-2xl font-bold ring-4 ring-white/10">
            {profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-4 text-xl font-bold flex items-center justify-center gap-1.5">
            {profile.display_name} <Lock className="w-4 h-4 text-white/40" />
          </h1>
          <p className="text-white/50 text-sm mt-1">This profile is private. Enter the password to view.</p>
          <form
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
          </form>
        </div>
      </div>
    );
  }

  const enabled = links.filter((l) => l.enabled);
  const featured = enabled.filter((l) => l.featured);
  const rest = enabled.filter((l) => !l.featured);
  const grouped = rest.reduce((acc, l) => {
    (acc[l.category] = acc[l.category] || []).push(l);
    return acc;
  }, {});
  const orderedCats = CATEGORY_ORDER.filter((c) => grouped[c]);

  const bg = profile.background_url;
  const theme = profile.theme_color || "#ec4899";

  const styleClasses = (style) => {
    switch (style) {
      case "solid": return { className: "text-white border-transparent", style: { background: theme } };
      case "outline": return { className: "bg-transparent border-2", style: { borderColor: theme + "80" } };
      case "pill": return { className: "rounded-full bg-white/10 border border-white/10", style: {} };
      default: return { className: "bg-white/10 border border-white/10", style: {} };
    }
  };

  const LinkIcon = ({ link }) =>
    link.custom_image ? (
      <img src={link.custom_image} alt="" className="w-9 h-9 rounded-xl object-cover shrink-0" />
    ) : (
      <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-pink-500/30 grid place-items-center text-lg shrink-0">
        {link.icon || "🔗"}
      </span>
    );

  return (
    <div
      className="min-h-screen text-white relative"
      style={{ background: bg ? undefined : `linear-gradient(180deg, ${theme}33, #0b0b12 60%)` }}
    >
      {bg && (
        <div className="absolute inset-0 -z-10">
          <img src={bg} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
        </div>
      )}

      <div className="max-w-md mx-auto px-5 py-10">
        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-white/10 bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-3xl font-bold">
            {profile.photo_url ? <img src={profile.photo_url} alt={profile.display_name} className="w-full h-full object-cover" /> : profile.display_name?.[0]?.toUpperCase()}
          </div>
          <h1 className="mt-4 text-2xl font-bold flex items-center gap-1.5">
            {profile.display_name}
            {profile.verified && <ShieldCheck className="w-5 h-5 text-fuchsia-400" />}
          </h1>
          <p className="text-white/40 text-sm">@{profile.username}</p>
          {profile.bio && <p className="mt-3 text-white/70 text-sm max-w-xs">{profile.bio}</p>}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-white/50">
            {profile.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {profile.location}</span>}
            {profile.occupation && <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {profile.occupation}</span>}
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-fuchsia-400">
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
                <span className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur border border-white/10 grid place-items-center text-2xl hover:border-fuchsia-400/60 hover:scale-105 transition">
                  {link.custom_image ? <img src={link.custom_image} alt="" className="w-full h-full rounded-2xl object-cover" /> : (link.icon || "🔗")}
                </span>
                <span className="text-[10px] text-white/50 max-w-[64px] truncate">{link.label}</span>
              </a>
            ))}
          </div>
        )}

        {/* Links */}
        <div className="mt-8 space-y-6">
          {orderedCats.map((cat) => (
            <div key={cat}>
              {cat !== "profile" && (
                <p className="text-[11px] uppercase tracking-widest text-white/30 mb-2 px-1">{CATEGORY_LABELS[cat]}</p>
              )}
              <div className="space-y-2.5">
                {grouped[cat].map((link) => {
                  const s = styleClasses(link.button_style);
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      style={s.style}
                      className={`group flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl backdrop-blur hover:border-fuchsia-400/50 transition ${s.className}`}
                    >
                      <LinkIcon link={link} />
                      <span className="font-medium text-sm flex-1 text-left">{link.label}</span>
                      <ArrowUpRight className="w-4 h-4 text-white/30 group-hover:text-fuchsia-400 transition" />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
          {enabled.length === 0 && (
            <p className="text-center text-white/40 text-sm py-10">No links yet.</p>
          )}
        </div>

        <div className="mt-10 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-white/30 hover:text-fuchsia-400">
            <span className="font-bold">Baddie.Card</span> · get yours
          </Link>
        </div>
      </div>
    </div>
  );
}