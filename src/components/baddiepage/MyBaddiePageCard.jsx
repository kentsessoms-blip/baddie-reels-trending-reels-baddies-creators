import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Copy, Pencil, QrCode, Share2, User } from "lucide-react";
import { Image } from "@/components/ui/image";
import PublicProfileQr from "@/components/PublicProfileQr";
import { profileUrl, baddiePageUrl } from "@/lib/profileUrl";

// The signed-in member's own BaddiePage entry point. One identity: this renders
// the same BaddieProfile record as the member's link-in-bio and Baddie Reels, so
// nothing here creates or copies a second profile.
export default function MyBaddiePageCard({ profile }) {
  const [qr, setQr] = useState(false);
  const [notice, setNotice] = useState("");

  if (!profile) {
    return (
      <section className="rounded-3xl border border-bl-ivory/12 bg-bl-panel p-6">
        <h2 className="text-xl font-bold text-bl-ivory">Your BaddiePage is next</h2>
        <p className="mt-2 text-sm leading-relaxed text-bl-ivory/65">
          Finish your profile setup and your BaddiePage is ready. Your link-in-bio, your page and Baddie Reels all live on one account.
        </p>
        <Link to="/onboarding" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-bl-pink px-5 text-sm font-bold text-bl-ink">
          Finish setup <ArrowUpRight className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  const username = profile.username;
  const pageUrl = baddiePageUrl(username);
  const bioUrl = profileUrl(username);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setNotice("Page link copied");
    } catch {
      setNotice("Select the page address below to copy it");
    }
  };

  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: `${profile.display_name} | BaddiePage`, url: pageUrl });
      else await copy();
    } catch (error) {
      if (error.name !== "AbortError") setNotice("Unable to share. Try copying the link.");
    }
  };

  return (
    <section className="rounded-3xl border border-bl-ivory/12 bg-bl-panel p-6">
      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-bl-pink">My BaddiePage</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-bl-ivory/20 bg-bl-ink text-xl font-bold text-bl-ivory">
          {profile.photo_url ? <Image src={profile.photo_url} alt={profile.display_name} className="h-full w-full" /> : (profile.display_name || username || "").charAt(0) || <User className="h-6 w-6" />}
        </span>
        <div className="min-w-0">
          <p className="truncate text-2xl font-bold leading-tight text-bl-ivory">{profile.display_name || username}</p>
          <p className="truncate text-sm text-bl-ivory/55">@{username}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <Link to={`/page/${encodeURIComponent(username)}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-bl-pink px-4 text-sm font-bold text-bl-ink">
          Open my BaddiePage <ArrowUpRight className="h-4 w-4" />
        </Link>
        <Link to="/dashboard" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-bl-ivory/18 px-4 text-sm font-semibold text-bl-ivory">
          <Pencil className="h-4 w-4" /> Edit my page
        </Link>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => setQr(true)} className="inline-flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl bg-bl-ivory/6 text-[11px] font-semibold text-bl-ivory/80">
          <QrCode className="h-4 w-4" /> QR
        </button>
        <button type="button" onClick={copy} className="inline-flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl bg-bl-ivory/6 text-[11px] font-semibold text-bl-ivory/80">
          <Copy className="h-4 w-4" /> Copy
        </button>
        <button type="button" onClick={share} className="inline-flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl bg-bl-ivory/6 text-[11px] font-semibold text-bl-ivory/80">
          <Share2 className="h-4 w-4" /> Share
        </button>
      </div>

      <p className="mt-3 break-all text-[11px] text-bl-ivory/45">{pageUrl}</p>
      <p className="mt-1 break-all text-[11px] text-bl-ivory/35">Link in bio: {bioUrl}</p>
      <p role="status" className="min-h-[1rem] text-[11px] text-bl-pink">{notice}</p>

      <PublicProfileQr open={qr} onClose={() => setQr(false)} url={pageUrl} displayName={profile.display_name} />
    </section>
  );
}