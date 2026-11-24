import React from "react";
import { Link } from "react-router-dom";
import { Hash, Layers, UserRound } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Image } from "@/components/ui/image";
import { REEL_CATEGORIES } from "@/components/reels/branded/reelsCategories";

// Category discovery built only from what the feed actually returned: the
// server's real categories, the hashtags on real reels, and the creators whose
// reels are in the feed right now. Nothing here is seeded or invented.
export default function ReelsDiscoverSheet({ open, onClose, items, theme, onTheme, onSearchTag }) {
  const creators = [];
  const seen = new Set();
  const tags = [];
  for (const item of items) {
    const creator = item.creator;
    if (creator?.username && !seen.has(creator.username) && creators.length < 8) {
      seen.add(creator.username);
      creators.push(creator);
    }
    for (const tag of item.hashtags || []) {
      if (!tags.includes(tag) && tags.length < 10) tags.push(tag);
    }
  }

  return (
    <Sheet open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <SheetContent side="bottom" className="br-sheet dark">
        <SheetTitle className="br-sheet-title">Discover Baddie Reels</SheetTitle>
        <SheetDescription className="br-sheet-sub">
          Categories, topics and creators from the reels published right now.
        </SheetDescription>

        <div className="br-disc-group">
          <p className="br-disc-title"><Layers size={12} aria-hidden="true" /> Categories</p>
          <div className="br-disc-chips">
            {REEL_CATEGORIES.map((category) => (
              <button
                key={category.id || "all"}
                type="button"
                aria-pressed={theme === category.id}
                className={theme === category.id ? "br-cat br-cat-on" : "br-cat"}
                onClick={() => { onTheme(category.id); onClose(); }}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <div className="br-disc-group">
          <p className="br-disc-title"><Hash size={12} aria-hidden="true" /> Topics in the feed</p>
          {tags.length ? (
            <div className="br-disc-chips">
              {tags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="br-cat"
                  onClick={() => { onSearchTag(tag.replace(/^#/, "")); onClose(); }}
                >
                  {tag}
                </button>
              ))}
            </div>
          ) : (
            <p className="br-disc-empty">No hashtags in the feed yet. They appear here as creators add them to their reels.</p>
          )}
        </div>

        <div className="br-disc-group">
          <p className="br-disc-title"><UserRound size={12} aria-hidden="true" /> Creators in this feed</p>
          {creators.length ? (
            <div className="br-disc-creators">
              {creators.map((creator) => (
                <Link key={creator.username} to={`/${encodeURIComponent(creator.username)}`} className="br-disc-creator" onClick={onClose}>
                  <span className="br-disc-face">
                    {creator.photo_url
                      ? <Image src={creator.photo_url} alt="" className="h-full w-full" fittingType="fill" />
                      : <UserRound size={22} aria-hidden="true" />}
                  </span>
                  <span className="br-disc-name">@{creator.username}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="br-disc-empty">No creators are in this feed yet.</p>
          )}
        </div>

        <p className="br-sheet-note">
          Only reels a moderator approved, from creators whose profile is public, appear in the feed. Each creator's BaddiePage holds their links and their AI.
        </p>
      </SheetContent>
    </Sheet>
  );
}