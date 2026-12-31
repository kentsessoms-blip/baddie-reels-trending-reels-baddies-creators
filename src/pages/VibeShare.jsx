import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from '@/lib/AuthContext';
import VibesActionSheet from '@/components/vibes/feed/VibesActionSheet';
import { ArrowLeft, Loader2, Lock, Sparkles, VideoOff } from "lucide-react";
import VibeWatchPlayer from "@/components/vibes/feed/VibeWatchPlayer";
import VibeShareIdentity from "@/components/vibes/feed/VibeShareIdentity";
import VibeShareNotice from "@/components/vibes/feed/VibeShareNotice";
import VibesShareStrip from "@/components/vibes/feed/VibesShareStrip";
import { reelCall, reelThumbnailUrl } from "@/lib/reels";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import "@/components/vibes/feed/VibesFeed.css";

// Stable share route: /vibe/{id}. A shared vibe link opens one real video with
// its creator and caption — never the whole feed with no preview — and it
// resolves to a correct state for whoever opens it (playable, audience-locked,
// still processing, or no longer available). Playback is authorized per viewer
// by the server, which also supplies the link's own title and thumbnail.

const OWNER_STATUS = {
  draft: "not published to the feed yet",
  pending_review: "still waiting for review",
  rejected: "not approved for the feed",
};

export default function VibeShare() {
  const { id } = useParams();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const vibe = data?.vibe || null;
  const creator = vibe?.creator || {};
  const state = data?.state;
  const caption = vibe?.caption || vibe?.title || "";
  const seoTitle = caption ? `${caption.slice(0, 60)} | Baddie Reels` : createFallbackTitle(creator);
  const seoDescription = caption || "Watch a vibe from the BaddieLink creator network.";

  useSeoMeta({
    title: seoTitle,
    description: seoDescription,
    path: `/vibe/${String(id || "")}`,
    image: vibe ? (reelThumbnailUrl(vibe) || creator.photo_url) : undefined,
    type: "video.other",
    // Every Baddie Reels video page stays out of search results entirely.
    robots: "noindex, nofollow",
  });

  useEffect(() => {
    let live = true;
    (async () => {
      setLoading(true);
      try {
        const res = await reelCall("getVibeShare", { vibe_id: String(id || "") });
        if (live) setData(res);
      } catch {
        if (live) setData({ state: "unavailable" });
      }
      if (live) setLoading(false);
    })();
    return () => { live = false; };
  }, [id]);

  const backBar = (
    <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-3 py-2">
      <Link to="/vibes" className="vf-watch-btn min-h-[36px] px-3 text-[12px]">
        <ArrowLeft className="h-4 w-4" /> Baddie Reels
      </Link>
      <button type="button" className="vf-watch-btn min-h-11 px-3 text-xs" aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event('open-josyln'))}>Jasmine AI</button>
    </div>
  );

  const page = (children) => (
    <div className="relative min-h-[100dvh] bg-vibes-black text-vibes-paper">
      {backBar}
      <div className="mx-auto w-full max-w-[520px] px-4 pb-16 pt-16">{children}</div>
    </div>
  );

  if (loading) {
    return <div className="grid min-h-[100dvh] place-items-center bg-vibes-black">
      <Loader2 className="h-6 w-6 animate-spin text-vibes-paper/50" />
    </div>;
  }

  if (state === "playable" || state === "owner_preview") {
    return page(<>
      <VibeWatchPlayer vibe={vibe} />
      {state === "owner_preview" && <p className="vf-watch-note">
        Only you can see this link — this vibe is {OWNER_STATUS[data?.review_status] || "not in the public feed yet"}.
      </p>}
      <VibeShareIdentity vibe={vibe} />
      {state === "playable" && <><VibesShareStrip vibe={vibe} className="vf-share-strip-static mt-5" surface="share_page" /><button type="button" className="vf-watch-btn mt-3" onClick={() => setParams({ comment: '1' }, { replace: true })}>Comments</button><VibesActionSheet user={user} action={params.get('comment') === '1' ? { type: 'comments', vibe } : null} onClose={() => setParams({}, { replace: true })} /></>}
      <Link to="/vibes" className="vf-primary mt-5 w-full">Watch more Baddie Reels</Link>
    </>);
  }

  if (state === "access_required") {
    const locked = data?.access === "vip";
    const username = creator.username;
    return page(<VibeShareNotice
      icon={locked ? Sparkles : Lock}
      title={locked ? "VIP vibe" : "Followers-only vibe"}
      body={locked
        ? "Upgrade to watch this exclusive video."
        : username ? `@${username} shares this vibe with followers only.` : "This creator shares this vibe with followers only."}
      ctaLabel={locked ? "See VIP plans" : (data?.signed_in ? (username ? `Follow @${username}` : "Open the creator's profile") : "Sign in to watch")}
      ctaTo={locked ? "/pricing" : (data?.signed_in ? (username ? `/${encodeURIComponent(username)}` : "/vibes") : `/login?returnTo=${encodeURIComponent(`/vibe/${id}`)}`)}
    />);
  }

  if (state === "restricted") {
    return page(<VibeShareNotice title="Baddie Reels isn't open to the public yet." body="This link will work once public videos are switched on." ctaLabel="Explore BaddieLink" ctaTo="/" />);
  }

  if (state === "processing" || state === "processing_owner") {
    return page(<>
      <VibeShareNotice icon={Loader2} title={state === "processing_owner" ? "Your vibe is still processing." : "This vibe is still processing."} body="It will play here as soon as the video provider finishes it." ctaLabel="Watch other vibes" ctaTo="/vibes" />
      <VibeShareIdentity vibe={vibe} />
    </>);
  }

  if (state === "no_video") {
    return page(<>
      <VibeShareNotice
        icon={VideoOff}
        title={data?.media_state === "failed" ? "This video couldn't be processed." : "There's no video on this vibe."}
        body={data?.media_state === "failed" ? "The upload failed at the video provider, so it can't play." : "This entry has no video attached to it."}
        ctaLabel="Watch other vibes"
        ctaTo="/vibes"
      />
      <VibeShareIdentity vibe={vibe} />
    </>);
  }

  return page(<VibeShareNotice
    title={state === "not_found" ? "We couldn't find that vibe." : "This vibe isn't available."}
    body="It may have been removed, or it was never shared publicly."
    ctaLabel="Browse Baddie Reels"
    ctaTo="/vibes"
  />);
}

function createFallbackTitle(creator) {
  return creator?.username ? `@${creator.username} on Baddie Reels | BaddieLink` : "Baddie Reels Video | BaddieLink";
}