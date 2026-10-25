import React from "react";
import { ShieldCheck } from "lucide-react";
import { getFontFamily, getBackgroundStyle, getButtonStyle, getAnimationClass, getAvatarBorderStyle } from "@/lib/profileTheme";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";
import { CATEGORY_LABELS } from "@/lib/baddieServices";
import { Image } from '@/components/ui/image';
import BaddiePageMedia from '@/components/BaddiePageMedia';
import VerifiedBaddieIdentity from '@/components/VerifiedBaddieIdentity';
import LinkBackgroundPhoto from '@/components/LinkBackgroundPhoto';
import ProfileCoverBanner from '@/components/ProfileCoverBanner';

// A compact, live preview of a Baddie profile used inside the theme studio.
export default function ProfilePreview({ profile, links }) {
  const bg = getBackgroundStyle(profile);
  const font = getFontFamily(profile);
  const anim = getAnimationClass(profile);
  const theme = profile.theme_color || "#ec4899";
  // A photo/video background always renders behind a dark scrim (getBackgroundStyle),
  // so the preview must use the on-dark palette there too, or the preview shows the
  // dark-on-dark name/handle the public page no longer has.
  const isLight = profile.dark_mode === false && !bg.hasMedia;
  const backgroundStyle = !profile.background_type || profile.background_type === 'none'
    ? { background: isLight
      ? `radial-gradient(120% 70% at 50% 0%, ${theme}12, transparent 60%), linear-gradient(180deg,#ffffff 0%,#f6f6f9 100%)`
      : `radial-gradient(120% 70% at 50% 0%, ${theme}22, transparent 60%), linear-gradient(180deg,#0c0c14 0%,#07070b 100%)` }
    : bg.style;
  const verifiedTheme = profile.theme_preset === "verified_baddie";

  const sample = [
    { label: "Instagram", url: "https://instagram.com/baddietap" },
    { label: "TikTok", url: "https://tiktok.com/@baddietap" },
    { label: "Email", url: "mailto:hi@baddietap.com" },
    { label: "Cash App", url: "https://cash.app/$baddietap" },
  ];

  // The profile's own links, in order, with section headings drawn exactly as
  // the public page draws them: a link whose category differs from the one above
  // it opens a group, unless smart ordering mixes the groups together.
  const rows = (links || sample).filter((l) => l.enabled !== false && l.category !== "promo").slice(0, 8);
  const showHeadings = !profile.smart_links && profile.theme_preset !== "verified_baddie";

  if (verifiedTheme) return <div className="mx-auto w-full max-w-[300px] bg-black p-2" style={{ fontFamily: font }}>
    <div className="rounded-[2rem] border border-white/15 bg-[linear-gradient(180deg,#4a1c31_0%,#1b0c18_35%,#090609_100%)] px-5 pb-8 pt-9 text-white shadow-2xl">
      <VerifiedBaddieIdentity profile={profile} compact />
      <ProfileCoverBanner profile={profile} dark className="mt-5" />
      <div className="mt-7 flex flex-col gap-2.5">
        {rows.map((l, i) => <div key={l.id || i} className="relative isolate flex min-h-12 items-center justify-center overflow-hidden rounded-[14px] border border-white/20 bg-[#1c161c]/90 px-3 text-center text-sm font-medium text-white"><LinkBackgroundPhoto src={l.background_image} /><span className="relative z-10">{l.label}</span></div>)}
      </div>
      <BaddiePageMedia profile={profile} theme={theme} dark />
    </div>
  </div>;

  return (
    <div
      className={`relative isolate w-full max-w-[300px] mx-auto rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl ${isLight ? "text-neutral-900" : "text-white"}`}
      style={{ ...backgroundStyle, fontFamily: font, minHeight: 480 }}
    >
      {bg.hasMedia && (
        <div className="absolute inset-0 -z-10" style={{ background: isLight ? "#ffffff" : "#07070b" }}>
          {bg.isVideo ? (
            <video src={bg.media} autoPlay muted loop playsInline className="w-full h-full object-cover" onError={(e) => { e.target.style.display = "none"; }} />
          ) : (
            <img src={bg.media} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = "none"; }} />
          )}
          <div className={`absolute inset-0 ${bg.overlay}`} />
        </div>
      )}

      <div className={anim}>
        {/* No painted header band: the old strip (and its cover overlay) was a
            leftover from the top-cover photo layout and cut a hard horizontal
            seam across the card. The card background now runs uninterrupted. */}
        <div className="relative z-10 px-5 pb-6 pt-8 flex flex-col items-center text-center">
          <div
            className="w-20 h-20 rounded-full overflow-hidden grid place-items-center text-2xl font-bold"
            style={{ background: `linear-gradient(135deg, ${theme}, ${theme}aa)`, boxShadow: [isLight ? "0 6px 18px rgba(0,0,0,0.12)" : "0 8px 24px rgba(0,0,0,0.45)", getAvatarBorderStyle(profile).ring].filter(Boolean).join(", ") }}
          >
            {profile.photo_url ? <Image src={profile.photo_url} alt="" className="w-full h-full object-cover" /> : (profile.display_name?.[0]?.toUpperCase() || "B")}
          </div>
          <h1 className="mt-2 text-xl font-bold flex items-center gap-1.5">
            {profile.display_name || "Your name"}
            {profile.verified && <ShieldCheck className="w-4 h-4" style={{ color: theme }} />}
          </h1>
          <p className="opacity-50 text-xs">baddielink.me/{profile.username || "handle"}</p>
          <ProfileCoverBanner profile={profile} dark={!isLight} className="mt-3" />
          {profile.location && <p className="opacity-50 text-xs mt-1">{profile.location}</p>}
          {profile.bio && <p className="mt-2 opacity-70 text-xs max-w-[220px]">{profile.bio}</p>}
        </div>

        <div
          className={`px-5 pb-6 ${profile.layout_mode === "grid" ? "grid grid-cols-2" : "flex flex-col"}`}
          style={{ gap: profile.link_spacing != null ? Number(profile.link_spacing) : 10 }}
        >
          {rows.map((l, i) => {
            const s = getButtonStyle(profile);
            const previous = rows[i - 1];
            const heading = showHeadings && l.category !== "profile" && previous?.category !== l.category ? CATEGORY_LABELS[l.category] : null;
            return (
              <React.Fragment key={l.id || i}>
                {heading && (
                  <p className={`${profile.layout_mode === "grid" ? "col-span-2 " : ""}-mb-1 mt-2 px-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${isLight ? "text-neutral-400" : "text-white/40"}`}>
                    {heading}
                  </p>
                )}
                <div
                  style={{ ...s.style, ...(l.background_image ? { color: '#fff' } : {}) }}
                  className={`relative isolate flex items-center gap-2.5 overflow-hidden px-3.5 py-3 rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer ${s.className} ${profile.layout_mode === "list" ? "rounded-none border-x-0" : ""}`}
                >
                  <LinkBackgroundPhoto src={l.background_image} />
                  <span className="relative z-10"><ServiceBadge link={l} size={28} /></span>
                  <span className="relative z-10 font-medium text-sm flex-1 text-left">{l.label}</span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
        <div className="px-5 pb-6"><BaddiePageMedia profile={profile} theme={theme} dark={!isLight} /></div>
      </div>
    </div>
  );
}