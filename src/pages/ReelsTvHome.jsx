import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Film, SearchX } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { reelCall } from "@/lib/reels";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import ReelsTvHero from "@/components/reelstv/ReelsTvHero";
import ReelsTvCategories, { REELS_TV_CATEGORIES } from "@/components/reelstv/ReelsTvCategories";
import ReelsTvSection from "@/components/reelstv/ReelsTvSection";
import ReelsTvReelCard from "@/components/reelstv/ReelsTvReelCard";
import ReelsTvBottomNav from "@/components/reelstv/ReelsTvBottomNav";
import "@/components/reelstv/reelstv.css";

const TITLE = "BaddieReels.tv | Where All The Baddies At";
const DESCRIPTION =
  "Watch short vertical reels from Baddie creators on BaddieReels.tv. Discover, watch, follow and get discovered — free to watch, no account needed.";
const HERO_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e48b9bdc8dc275e98a809e8421c9bc0b_generated_image.png";

const PLACE_CATEGORIES = ["by_city", "worldwide"];

function matchesCategory(reel, key) {
  const haystack = [reel.title, reel.caption, reel.theme, ...(reel.hashtags || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(key);
}

export default function ReelsTvHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [category, setCategory] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const onReelsHost =
    typeof window !== "undefined" &&
    ["baddiereels.tv", "baddiereels.com"].includes(window.location.hostname.toLowerCase().replace(/^www\./, ""));

  useSeoMeta({
    title: TITLE,
    description: DESCRIPTION,
    image: HERO_IMAGE,
    siteName: "BaddieReels.tv",
    canonicalUrl: onReelsHost
      ? `https://${window.location.hostname.toLowerCase().replace(/^www\./, "")}/`
      : `${window.location.origin}/reels-tv`,
  });

  const home = useQuery({
    queryKey: ["reels-tv-home", user?.id || "guest"],
    queryFn: () => reelCall("getReelsHome", {}),
    staleTime: 30000,
    retry: false,
  });

  const data = home.data;
  const allReels = data?.all_reels || [];
  const sections = data?.sections || [];
  const trimmedQuery = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!allReels.length) return [];
    let list = allReels;
    if (category === "verified") list = list.filter((reel) => reel.creator?.verified);
    else if (category !== "all" && category !== "trending" && category !== "latest") {
      list = list.filter((reel) => matchesCategory(reel, category));
    }
    if (trimmedQuery) {
      list = list.filter((reel) =>
        [reel.creator?.username, reel.creator?.display_name, reel.title, reel.caption]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(trimmedQuery)
      );
    }
    return list;
  }, [allReels, category, trimmedQuery]);

  // Trending and Latest are server-ordered sections, not a client filter: the
  // ranking is what makes them what they are.
  const signal = category === "trending" || category === "latest";
  const focused = trimmedQuery || (category !== "all" && !PLACE_CATEGORIES.includes(category) && !signal);
  const categoryLabel = REELS_TV_CATEGORIES.find((entry) => entry.key === category)?.label;
  const shownSections = category === "all" ? sections : sections.filter((section) => section.key === category);

  const onCategory = (key) => {
    if (PLACE_CATEGORIES.includes(key)) {
      navigate("/reels-tv/places");
      return;
    }
    setCategory(key);
  };

  const loading = home.isPending;
  const notLive = data && data.live === false;

  return (
    <div className="rtv">
      <ReelsTvNav
        user={user}
        active={category}
        onSelect={onCategory}
        searchOpen={searchOpen}
        query={query}
        onQuery={setQuery}
        onToggleSearch={() => {
          setSearchOpen((open) => {
            if (open) setQuery("");
            return !open;
          });
        }}
      />

      <ReelsTvHero signedIn={!!user} />
      <ReelsTvCategories active={category} onChange={onCategory} />

      <main className="rtv-wrap rtv-main">
        {loading && (
          <div className="rtv-empty" role="status">
            <p className="rtv-empty-title"><Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading BaddieReels</p>
          </div>
        )}

        {home.isError && (
          <div className="rtv-empty">
            <p className="rtv-empty-title"><Film size={14} aria-hidden="true" /> The feed couldn't load</p>
            <p className="rtv-empty-body">Nothing was lost. Try again in a moment.</p>
            <button type="button" className="rtv-empty-cta" onClick={() => home.refetch()}>Try again</button>
          </div>
        )}

        {notLive && (
          <p className="rtv-notice">
            {data.reason === "reels_disabled"
              ? "BaddieReels isn't open to the public yet. Check back soon."
              : "BaddieReels is in limited testing right now. Public reels open once the team finishes review."}
          </p>
        )}

        {data?.live && (
          <>
            {!allReels.length && (
              <div className="rtv-empty" style={{ marginTop: 18 }}>
                <p className="rtv-empty-title"><Film size={14} aria-hidden="true" /> No reels published yet</p>
                <p className="rtv-empty-body">
                  Every reel on BaddieReels is reviewed before it goes live. Nothing is shown here until a real
                  creator's reel has been approved — no sample profiles, no placeholder videos.
                </p>
                <Link to={user ? "/dashboard" : "/register"} className="rtv-empty-cta">
                  {user ? "Publish your first reel" : "Become a Baddie"}
                </Link>
              </div>
            )}

            {allReels.length > 0 && !focused && shownSections.map((section) => (
              <ReelsTvSection key={section.key} section={section} />
            ))}

            {allReels.length > 0 && !focused && shownSections.length === 0 && (
              <div className="rtv-empty" style={{ marginTop: 18 }}>
                <p className="rtv-empty-title"><Film size={14} aria-hidden="true" /> No {categoryLabel.toLowerCase()} reels yet</p>
                <p className="rtv-empty-body">
                  This list fills up from real plays. Nothing is shown until a published reel earns its place.
                </p>
                <button type="button" className="rtv-empty-cta" onClick={() => setCategory("all")}>
                  Back to all reels
                </button>
              </div>
            )}

            {allReels.length > 0 && focused && (
              <section className="rtv-section" aria-live="polite">
                <div className="rtv-section-head">
                  <div>
                    <h2 className="rtv-section-title">
                      {trimmedQuery ? `Results for “${query.trim()}”` : `${categoryLabel} reels`}
                    </h2>
                    <p className="rtv-section-sub">
                      {filtered.length} {filtered.length === 1 ? "reel" : "reels"}
                    </p>
                  </div>
                </div>
                {filtered.length > 0 ? (
                  <div className="rtv-grid">
                    {filtered.map((reel) => <ReelsTvReelCard key={reel.id} reel={reel} />)}
                  </div>
                ) : (
                  <div className="rtv-empty">
                    <p className="rtv-empty-title"><SearchX size={14} aria-hidden="true" /> Nothing here yet</p>
                    <p className="rtv-empty-body">
                      {trimmedQuery
                        ? "No published reel matches that search yet."
                        : `No published reels are tagged ${categoryLabel} yet.`}
                    </p>
                    <button
                      type="button"
                      className="rtv-empty-cta"
                      onClick={() => { setCategory("all"); setQuery(""); }}
                    >
                      Back to all reels
                    </button>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      <footer className="rtv-foot">
        <div className="rtv-wrap rtv-foot-inner">
          <div>
            <p className="rtv-brand-word">BaddieReels<em>.tv</em></p>
            <p className="rtv-foot-tag">
              Don't just watch. Tap in. Watch reels from Baddie creators, follow the ones you love, and every
              creator links back to their own profile.
            </p>
          </div>
          <div className="rtv-foot-links">
            <Link to="/reels">Watch Reels</Link>
            <Link to="/reels-tv/places">Baddies Worldwide</Link>
            <Link to="/reels-tv/plans">Memberships</Link>
            <Link to="/community-guidelines">Community Guidelines</Link>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-use">Terms of Use</Link>
          </div>
        </div>
        <div className="rtv-wrap">
          <p className="rtv-foot-fine">
            Reels are published by their creators after review. View counts are real plays, and no profile,
            follower count or verification badge is ever invented.
          </p>
        </div>
      </footer>

      <ReelsTvBottomNav active={category === "trending" ? "trending" : "all"} onSelect={onCategory} user={user} />
    </div>
  );
}