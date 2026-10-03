import React from "react";
import { Image } from "@/components/ui/image";
import { getCoverOverlayStyle } from "@/lib/profileTheme";

// The member's uploaded cover banner, shown as a contained card BELOW the
// identity block (avatar, name, @username) on both the public profile and the
// live dashboard preview, so the two always render the same order.
// The "fade" overlay exists to blend a top-of-page header into the page, so it
// is skipped in this position; tint / vignette / blur still apply.
export default function ProfileCoverBanner({ profile, dark, className = "" }) {
  if (!profile?.cover_url) return null;
  const overlay = (profile.cover_overlay || "fade") === "fade" ? null : getCoverOverlayStyle(profile, dark);
  return (
    <div className={`relative w-full aspect-[3/1] overflow-hidden rounded-2xl border ${dark ? "border-white/10" : "border-black/5"} ${className}`}>
      <Image src={profile.cover_url} alt={`${profile.display_name || profile.username || "Profile"} cover banner`} className="h-full w-full" />
      {overlay && <div className="absolute inset-0" style={overlay} />}
    </div>
  );
}