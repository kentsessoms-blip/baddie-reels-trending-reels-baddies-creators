import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Share2, ShieldAlert } from "lucide-react";
import ShortCard from "@/components/shorts/ShortCard";
import ShortsGateNotice from "@/components/shorts/ShortsGateNotice";
import ShareSheet from "@/components/shorts/ShareSheet";
import { shortsCall, shortShareUrl, deviceType } from "@/lib/shorts";
import { useSeoMeta } from "@/hooks/useSeoMeta";

// Stable share route: /short/{code}. A shared link resolves to a real, correct
// state for whoever opens it — playable, sign-in required, restricted, still in
// review, or no longer available. Playback is authorized per viewer.
export default function ShortDetail() {
  const { code } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const seoShort = data?.short;
  const seoTitle = seoShort?.caption ? `${seoShort.caption.slice(0, 60)} | Baddie Reels` : "Baddie Reels Video | BaddieLink";
  const seoDescription = seoShort?.caption || "Watch a short video from the BaddieLink creator network.";
  useSeoMeta({ title: seoTitle, description: seoDescription, path: `/short/${String(code || "").toUpperCase()}`, image: seoShort?.cover_url || seoShort?.thumbnail_url, type: "video.other", robots: seoShort?.mux_playback_id ? "index, follow, max-image-preview:large" : "noindex, nofollow" });

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        setData(await shortsCall("getShortByCode", { code: String(code || "").toUpperCase() }));
      } catch {
        setData({ state: "unavailable" });
      }
      setLoading(false);
    })();
  }, [code]);

  useEffect(() => {
    if (!seoShort?.mux_playback_id || !seoShort?.cover_url && !seoShort?.thumbnail_url) return undefined;
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: seoTitle,
      description: seoDescription,
      thumbnailUrl: seoShort.cover_url || seoShort.thumbnail_url,
      uploadDate: seoShort.published_at || new Date().toISOString(),
      duration: `PT${Math.max(1, Math.round(seoShort.duration || 1))}S`,
      contentUrl: `https://stream.mux.com/${seoShort.mux_playback_id}.m3u8`,
      embedUrl: `https://baddie.id/short/${seoShort.short_code}`,
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "baddie-video-schema";
    script.text = JSON.stringify(structuredData);
    document.head.appendChild(script);
    return () => script.remove();
  }, [seoShort, seoTitle, seoDescription]);

  const backBar = (
    <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-3 py-2">
      <Link to="/vibes" className="shorts-chip inline-flex items-center gap-1.5 text-[12px] font-semibold text-white/90">
        <ArrowLeft className="h-4 w-4" /> Baddie Reels
      </Link>
      {data?.state === "playable" && (
        <button type="button" onClick={() => setShareOpen(true)} className="shorts-chip inline-flex items-center gap-1.5 text-[12px] font-semibold text-white/90">
          <Share2 className="h-4 w-4" /> Share
        </button>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-black">
        <Loader2 className="h-6 w-6 animate-spin text-white/50" />
      </div>
    );
  }

  if (data?.state === "playable") {
    const short = {
      id: data.short_id,
      short_code: data.short.short_code,
      caption: data.short.caption,
      hashtags: data.short.hashtags,
      location_label: data.short.location_label,
      cover_url: data.short.cover_url,
      captions_url: data.short.captions_url,
      comments_enabled: data.short.comments_enabled,
      counts: data.short.counts,
      creator: data.short.creator,
      viewer: { liked: false, saved: false, following: false, is_own: !!data.short.is_own },
      duration: data.short.duration,
    };
    return (
      <div className="shorts-viewport relative mx-auto h-[100dvh] max-w-[520px] bg-black">
        {backBar}
        <ShortCard short={short} standalone index={0} activeIndex={0} backgrounded={false} muted={false} onToggleSound={() => {}} />
        <ShareSheet short={short} open={shareOpen} onClose={() => setShareOpen(false)} onShared={() => {
          shortsCall("recordShortEvent", { short_id: short.id, events: [{ type: "share" }], surface: "share", device_type: deviceType() }).catch(() => {});
        }} />
      </div>
    );
  }

  if (data?.state === "sign_in_required") {
    return (
      <div className="min-h-[100dvh] bg-black">
        {backBar}
        <div className="mx-auto max-w-md px-5 py-24 text-center text-white">
          <h1 className="font-heading text-2xl font-bold">Sign in to watch</h1>
          <p className="mt-2 text-sm text-white/70">
            @{data?.short?.creator?.username || "this creator"} shared a Baddie Reel. Watching needs a signed-in account.
          </p>
          <button
            type="button"
            onClick={() => window.location.assign(`/login?returnTo=${encodeURIComponent(shortShareUrl(data?.short?.short_code))}`)}
            className="mt-6 inline-flex min-h-[48px] items-center rounded-full bg-fuchsia-500 px-6 text-sm font-bold text-white"
          >
            Sign in
          </button>
        </div>
      </div>
    );
  }

  if (data?.state === "restricted") {
    return (
      <div className="min-h-[100dvh] bg-black">
        {backBar}
        <ShortsGateNotice access={{ entitlement: { reason: data.reason }, blocking_reasons: [], mux: { configured: true } }} loading={false} />
      </div>
    );
  }

  const messages = {
    pending_review: "This vibe is still in review.",
    pending_review_owner: "Your vibe is waiting for a moderator to review it.",
    processing: "This vibe is still processing.",
    processing_owner: "Your vibe is still processing.",
    removed: "This vibe is no longer available.",
    unavailable: "This vibe isn't available.",
    not_found: "We couldn't find that vibe.",
  };

  return (
    <div className="min-h-[100dvh] bg-black">
      {backBar}
      <div className="mx-auto max-w-md px-5 py-24 text-center text-white">
        <ShieldAlert className="mx-auto h-7 w-7 text-white/40" />
        <h1 className="mt-3 font-heading text-xl font-bold">{messages[data?.state] || messages.not_found}</h1>
        {data?.short?.creator?.username && (
          <p className="mt-2 text-sm text-white/60">From @{data.short.creator.username}</p>
        )}
        <Link to="/vibes" className="mt-6 inline-flex min-h-[44px] items-center rounded-full border border-white/20 px-5 text-sm font-semibold text-white/85">
          Browse Baddie Reels
        </Link>
      </div>
    </div>
  );
}