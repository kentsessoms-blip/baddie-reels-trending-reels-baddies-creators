import React from "react";
import { Link as LinkIcon } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function ProfilePreview({ profile, links }) {
  const initial = profile.display_name?.[0]?.toUpperCase() || "B";
  return <div className="rounded-[28px] border border-fuchsia-400/20 bg-[#160d19] p-5 text-center shadow-2xl shadow-fuchsia-950/30">
    <div className="mx-auto grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-fuchsia-500 to-pink-400 text-2xl font-bold">
      {profile.photo_url ? <Image src={profile.photo_url} alt="Profile" className="h-full w-full" /> : initial}
    </div>
    <h3 className="mt-3 font-bold">{profile.display_name || "Your name"}</h3>
    <p className="text-xs text-fuchsia-300">@{profile.username || "username"}</p>
    {profile.bio && <p className="mt-3 text-xs leading-5 text-white/65">{profile.bio}</p>}
    <div className="mt-4 space-y-2">{links.length ? links.map((link) => <div key={link.url} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs"><LinkIcon className="h-3.5 w-3.5 text-fuchsia-300" />{link.label}</div>) : <div className="rounded-xl border border-dashed border-white/15 p-3 text-xs text-white/35">Your links will appear here</div>}</div>
  </div>;
}