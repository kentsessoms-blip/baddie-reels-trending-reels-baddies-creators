import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

// The creator's most recent video from their connected channel, pulled by the
// server and shown on their public profile. Renders nothing when no channel is
// connected or the pull has nothing to show.
export default function ProfileLatestVideo({ profile, dark }) {
  const [video, setVideo] = useState(null);
  const [playing, setPlaying] = useState(false);
  const username = profile?.username;

  useEffect(() => {
    let cancelled = false;
    if (!username) return;
    base44.functions
      .invoke("manageProfileVideo", { action: "view", username })
      .then((res) => {
        if (!cancelled) setVideo(res.data?.video || null);
      })
      .catch(() => {
        if (!cancelled) setVideo(null);
      });
    return () => {
      cancelled = true;
    };
  }, [username]);

  if (!video?.video_id) return null;

  return (
    <section className="hp-latest-video mt-6 w-full" aria-label="Latest video">
      <p
        className={`mb-2 text-left text-[11px] font-semibold uppercase tracking-[0.18em] ${
          dark ? "text-white/40" : "text-neutral-400"
        }`}
      >
        Latest video{video.channel_name ? ` · ${video.channel_name}` : ""}
      </p>

      <div
        className={`overflow-hidden rounded-2xl ${
          dark ? "border border-white/10 bg-white/[0.05]" : "border border-black/[0.07] bg-white shadow-sm"
        }`}
      >
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.video_id}?autoplay=1&rel=0`}
            title={video.title || "Latest video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="block w-full border-0"
            style={{ aspectRatio: "16 / 9" }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${video.title || "latest video"}`}
            className="group relative block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          >
            <Image
              src={video.thumbnail_url}
              alt=""
              className="block w-full object-cover"
              style={{ aspectRatio: "16 / 9" }}
              fittingType="fill"
            />
            <span className="absolute inset-0 grid place-items-center bg-black/25 transition group-hover:bg-black/40">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-white/90 text-black shadow-lg">
                <Play className="h-6 w-6 fill-current" />
              </span>
            </span>
          </button>
        )}
      </div>

      {video.title && (
        <p
          className={`mt-2 line-clamp-2 text-left text-sm font-semibold ${
            dark ? "text-white/80" : "text-neutral-800"
          }`}
        >
          {video.title}
        </p>
      )}
    </section>
  );
}