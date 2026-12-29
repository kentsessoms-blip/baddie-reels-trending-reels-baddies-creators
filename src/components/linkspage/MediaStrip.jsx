import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Play, Film, Images } from "lucide-react";
import { reelCall, reelThumbnailUrl } from "@/lib/reels";
import { Dialog, DialogTitle, DialogContent } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { t } from "@/lib/linksPage/i18n";

export default function MediaStrip({ profile, portfolio, hub, lang, preview, viewer }) {
  const [index, setIndex] = useState(null);
  const username = profile.username.toLowerCase();
  const { data } = useQuery({
    queryKey: ["creator-public-media", profile.id, viewer?.id || "guest"],
    queryFn: () => reelCall("getReelsFeed", { search: username }),
    enabled: !preview && !hub,
    staleTime: 30000,
    retry: false,
  });
  const reels = (data?.items || [])
    .filter((r) => r.creator?.username?.toLowerCase() === username && r.id)
    .slice(0, 6);
  const photos = [
    ...new Set(
      [...(profile.gallery || []), ...(!hub ? portfolio.map((item) => item.image_url) : [])].filter(
        (url) => typeof url === "string" && /^https?:\/\//i.test(url),
      ),
    ),
  ];
  return (
    <>
      {!hub && reels.length > 0 && (
        <section>
          <h2 className="bc-label">
            <Film size={16} />
            Reels
          </h2>
          <div className="bc-media">
            {reels.map((reel, i) => {
              const poster = reelThumbnailUrl(reel);
              return (
                <a
                  key={reel.id}
                  href={"/reels?v=" + encodeURIComponent(reel.id)}
                  aria-label={"Play reel " + (i + 1)}
                >
                  {poster && <Image src={poster} alt="" loading="lazy" />}
                  <Play fill="white" size={18} />
                </a>
              );
            })}
          </div>
        </section>
      )}
      {photos.length > 0 && (
        <section>
          <h2 className="bc-label">
            <Images size={16} />
            {t(lang, "photos")}
          </h2>
          <div className="bc-media bc-photos">
            {photos.map((url, i) => (
              <button
                type="button"
                key={url}
                onClick={() => setIndex(i)}
                aria-label={t(lang, "photos") + " " + (i + 1)}
              >
                <Image src={url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
          {index !== null && photos[index] && (
            <Dialog open onOpenChange={(open) => !open && setIndex(null)}>
              <DialogContent className="bc-modal" aria-describedby={undefined}>
                <DialogTitle>
                  {t(lang, "photos")} · {index + 1} / {photos.length}
                </DialogTitle>
                <img
                  src={photos[index]}
                  alt={profile.display_name + " " + (index + 1)}
                  style={{ maxHeight: "68dvh", width: "100%", objectFit: "contain" }}
                />
                {photos.length > 1 && (
                  <div className="flex justify-between">
                    <button
                      className="bc-send"
                      aria-label="Previous"
                      onClick={() => setIndex((index + photos.length - 1) % photos.length)}
                    >
                      ←
                    </button>
                    <button
                      className="bc-send"
                      aria-label="Next"
                      onClick={() => setIndex((index + 1) % photos.length)}
                    >
                      →
                    </button>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          )}
        </section>
      )}
    </>
  );
}
