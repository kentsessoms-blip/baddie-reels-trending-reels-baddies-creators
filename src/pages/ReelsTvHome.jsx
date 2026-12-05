import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Crown, Film, Loader2, SearchX } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { reelCall } from "@/lib/reels";
import { canonicalFor } from "@/lib/canonical";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import ReelsTvHero from "@/components/reelstv/ReelsTvHero";
import ReelsTvWomenBand from "@/components/reelstv/ReelsTvWomenBand";
import ReelsTvCategories from "@/components/reelstv/ReelsTvCategories";
import ReelsTvSection from "@/components/reelstv/ReelsTvSection";
import ReelsTvReelCard from "@/components/reelstv/ReelsTvReelCard";
import ReelsTvFeaturedCarousel from "@/components/reelstv/ReelsTvFeaturedCarousel";
import ReelsTvPlayer from "@/components/reelstv/ReelsTvPlayer";
import ReelsTvHomeTopBar from "@/components/reelstv/home/ReelsTvHomeTopBar";
import ReelsTvHomeSearch from "@/components/reelstv/home/ReelsTvHomeSearch";
import ReelsTvHomeChips, { chipLabel } from "@/components/reelstv/home/ReelsTvHomeChips";
import ReelsTvFeaturedReel from "@/components/reelstv/home/ReelsTvFeaturedReel";
import ReelsTvReelGrid from "@/components/reelstv/home/ReelsTvReelGrid";
import ReelsTvCreatorStrip from "@/components/reelstv/home/ReelsTvCreatorStrip";
import ReelsTvTopCreators from "@/components/reelstv/leaderboard/ReelsTvTopCreators";
import ReelsTvHomeBottomNav from "@/components/reelstv/home/ReelsTvHomeBottomNav";
import "@/components/reelstv/reelstv.css";
import "@/components/reelstv/home/reelstv-home.css";

const TITLE = "BaddieReels.tv | Where All The Baddies At";
const DESCRIPTION =
  "Watch short vertical reels from women creators of every background on BaddieReels.tv. Discover, watch, follow and get discovered — free to watch, no account needed.";
const HERO_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e48b9bdc8dc275e98a809e8421c9bc0b_generated_image.png";

// These two pills are places, not filters: they open the creator directory.
const PLACE_KEYS = ["by_city", "worldwide"];
const CREATOR_DIRECTORY = "/reels-tv/places";

const FOCUS_TITLE = {
  latest: "All Reels",
  verified: "Verified Reels",
};

const TEXT_CATEGORIES = ["beauty", "fashion", "lifestyle", "music"];

function matchesText(reel, term) {
  return [reel.title, reel.caption, reel.theme, ...(reel.hashtags || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(term);
}

function searchText(reel) {
  return [reel.creator?.username, reel.creator?.display_name, reel.title, reel.caption, ...(reel.hashtags || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export default function ReelsTvHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // Desktop keeps its own filter state; the mobile discovery layer has its own
  // so neither surface can disturb the other.
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [mChip, setMChip] = useState("for_you");
  const [mQuery, setMQuery] = useState("");
  const [watching, setWatching] = useState(null);

  // The page supplies its own five-tab bar on phones, so the app-wide one steps
  // aside while this page is mounted.
  useEffect(() => {
    document.body.classList.add("rtvh-page-open");
    return () => document.body.classList.remove("rtvh-page-open");
  }, []);

  useSeoMeta({
    title: TITLE,
    description: DESCRIPTION,
    image: HERO_IMAGE,
    siteName: "BaddieReels.tv",
    // The front door on every host: always canonical to the reels site.
    canonicalUrl: canonicalFor(window.location.pathname),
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

  const trending = sections.find((section) => section.key === "trending");
  const featured = sections.find((section) => section.key === "featured");
  const featuredCreators = featured?.items || [];
  const rest = sections.filter((section) => section.key !== "trending" && section.key !== "featured");

  // ── desktop filtering (unchanged) ─────────────────────────────────────────
  const trimmedQuery = query.trim().toLowerCase();
  const focused = !!trimmedQuery || (category !== "all" && category !== "trending");
  const focusTitle = trimmedQuery
    ? `Results for “${query.trim()}”`
    : FOCUS_TITLE[category] || `${category[0].toUpperCase()}${category.slice(1)} Reels`;

  const filtered = useMemo(() => {
    if (!allReels.length) return [];
    let list = allReels;
    if (category === "verified") list = list.filter((reel) => reel.creator?.verified);
    else if (category !== "all" && category !== "latest" && category !== "trending") {
      list = list.filter((reel) => matchesText(reel, category));
    }
    if (trimmedQuery) list = list.filter((reel) => searchText(reel).includes(trimmedQuery));
    return list;
  }, [allReels, category, trimmedQuery]);

  // ── mobile discovery ──────────────────────────────────────────────────────
  const creatorRoster = useMemo(() => {
    const seen = new Set();
    const roster = [];
    for (const section of sections) {
      if (section.kind !== "creators") continue;
      for (const creator of section.items || []) {
        if (!creator?.profile_id || seen.has(creator.profile_id)) continue;
        seen.add(creator.profile_id);
        roster.push(creator);
      }
    }
    return roster;
  }, [sections]);

  const mTerm = mQuery.trim().toLowerCase();

  const mobileReels = useMemo(() => {
    if (mChip === "live") return [];
    let list = mChip === "trending" ? trending?.items || [] : allReels;
    if (TEXT_CATEGORIES.includes(mChip)) list = list.filter((reel) => matchesText(reel, mChip));
    if (mChip === "new") {
      list = [...list].sort((a, b) => String(b.created_date || "").localeCompare(String(a.created_date || "")));
    }
    if (mTerm) list = list.filter((reel) => searchText(reel).includes(mTerm));
    return list;
  }, [allReels, trending, mChip, mTerm]);

  const matchedCreators = useMemo(() => {
    if (!mTerm) return [];
    return creatorRoster.filter((creator) =>
      [creator.username, creator.display_name].filter(Boolean).join(" ").toLowerCase().includes(mTerm)
    );
  }, [creatorRoster, mTerm]);

  const heroReel = !mTerm && mChip === "for_you"
    ? allReels.find((reel) => reel.pinned) || allReels[0] || null
    : null;

  const emptyCopy = (() => {
    if (mChip === "live") {
      return {
        title: "Nobody is live right now",
        body: "Live rooms appear here the moment a creator goes live. Nothing is shown until then.",
      };
    }
    if (mTerm) {
      return {
        title: "No matches for that search",
        body: `Nothing published matches “${mQuery.trim()}” yet. Try a creator's handle, a hashtag or a category.`,
      };
    }
    if (mChip === "trending") {
      return {
        title: "Nothing trending yet",
        body: "Trending fills up from real plays. No published reel has enough plays in the last few days to rank here.",
      };
    }
    if (mChip !== "for_you") {
      return {
        title: `No ${chipLabel(mChip)} reels yet`,
        body: "This category fills up as creators publish. Nothing appears until a real reel is approved for the feed.",
      };
    }
    return {
      title: "No reels published yet",
      body: "Every reel is reviewed before it goes live. Nothing is shown here until a real creator's reel has been approved.",
    };
  })();

  const resetMobile = () => {
    setMChip("for_you");
    setMQuery("");
  };

  const openPlayer = (reel, list) => setWatching({
    startId: reel.id,
    items: list && list.length ? list : allReels,
  });
  const openLatest = allReels[0] ? () => openPlayer(allReels[0], allReels) : undefined;

  const onCategory = (key) => {
    if (PLACE_KEYS.includes(key)) {
      navigate(CREATOR_DIRECTORY);
      return;
    }
    setCategory(key);
  };

  const loading = home.isPending;
  const notLive = data && data.live === false;

  const mobileEmpty = (
    <div className="rtvh-empty">
      <p className="rtvh-empty-title"><SearchX size={14} aria-hidden="true" /> {emptyCopy.title}</p>
      <p className="rtvh-empty-body">{emptyCopy.body}</p>
      {(mTerm || mChip !== "for_you") && (
        <button type="button" className="rtvh-cta" onClick={resetMobile}>Back to For You</button>
      )}
    </div>
  );

  return (
    <div className="rtv rtv-home">
      {/* ───────────── premium mobile discovery (below 1024px) ───────────── */}
      <div className="rtvh">
        <h1 className="rtvh-sr">BaddieReels.tv — watch reels from women creators of every background</h1>

        <ReelsTvHomeTopBar
          user={user}
          onSearch={() => {
            searchRef.current?.focus();
            searchRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
          }}
        />

        <ReelsTvHomeSearch value={mQuery} onChange={setMQuery} inputRef={searchRef} />

        {!mTerm && <ReelsTvHomeChips active={mChip} onChange={setMChip} />}

        {loading && (
          <div aria-busy="true" aria-live="polite">
            <div className="rtvh-skel-hero" />
            <div className="rtvh-skel-grid" style={{ marginTop: 18 }}>
              {Array.from({ length: 9 }).map((_, index) => <span key={index} />)}
            </div>
          </div>
        )}

        {home.isError && (
          <div className="rtvh-notice" role="alert">
            The feed couldn't load. Nothing was lost.
            <button type="button" className="rtvh-cta" style={{ marginTop: 10 }} onClick={() => home.refetch()}>
              Try again
            </button>
          </div>
        )}

        {notLive && (
          <p className="rtvh-notice">
            {data.reason === "reels_disabled"
              ? "BaddieReels isn't open to the public yet. Check back soon."
              : "BaddieReels is in limited testing right now. Public reels open once the team finishes review."}
          </p>
        )}

        {data?.live && (
          <>
            {!mTerm && mChip === "for_you" && (
              <ReelsTvFeaturedReel reel={heroReel} onOpen={(reel) => openPlayer(reel, allReels)} />
            )}

            {!mTerm && mChip === "for_you" && <ReelsTvTopCreators />}

            {matchedCreators.length > 0 && (
              <ReelsTvCreatorStrip creators={matchedCreators} viewer={user} title="Creators" showAll={false} />
            )}

            <div className="rtvh-head">
              <div>
                <h2 className="rtvh-head-title">
                  {mTerm ? `Results for “${mQuery.trim()}”` : chipLabel(mChip)}
                </h2>
                <p className="rtvh-head-sub" aria-live="polite">
                  {mobileReels.length} {mobileReels.length === 1 ? "reel" : "reels"}
                </p>
              </div>
              <Link to="/reels" className="rtvh-head-link">Open feed</Link>
            </div>

            <ReelsTvReelGrid
              reels={mobileReels}
              onOpen={(reel) => openPlayer(reel, mobileReels)}
              empty={mobileEmpty}
            />

            {!mTerm && creatorRoster.length > 0 && (
              <ReelsTvCreatorStrip creators={creatorRoster.slice(0, 8)} viewer={user} />
            )}
          </>
        )}

        <ReelsTvHomeBottomNav user={user} />
      </div>

      {/* ───────────── desktop layout (unchanged) ───────────── */}
      <div className="rtvh-desk">
        <ReelsTvNav user={user} active={category} onSelect={onCategory} query={query} onQuery={setQuery} />

        {/* While a search or a category is active the feed jumps straight to its
            results, so the hero never stands between the viewer and what they
            typed. */}
        {!focused && (
          <>
            <ReelsTvHero signedIn={!!user} onWatch={openLatest} />

            <div className="rtv-wrap">
              <ReelsTvWomenBand />
            </div>

            {featuredCreators.length > 0 && (
              <div className="rtv-wrap">
                <ReelsTvFeaturedCarousel creators={featuredCreators} />
              </div>
            )}
          </>
        )}

        {/* The filter strip steps aside while a search is running, so the
            matches sit directly under the search field. */}
        {!trimmedQuery && <ReelsTvCategories active={category} onChange={onCategory} />}

        <main className="rtv-wrap rtv-main">
          {loading && (
            <div className="rtv-empty" role="status">
              <p className="rtv-empty-title">
                <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading BaddieReels
              </p>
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

          {data?.live && !allReels.length && (
            <div className="rtv-empty" style={{ marginTop: 14 }}>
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

          {data?.live && allReels.length > 0 && focused && (
            <section className="rtv-section" aria-live="polite">
              <div className="rtv-section-head">
                <div className="rtv-section-heading">
                  <h2 className="rtv-section-title">{focusTitle}</h2>
                  <p className="rtv-section-sub">
                    {filtered.length} {filtered.length === 1 ? "reel" : "reels"}
                  </p>
                </div>
              </div>
              {filtered.length > 0 ? (
                <div className="rtv-reel-row">
                  {filtered.map((reel) => (
                    <ReelsTvReelCard
                      key={reel.id}
                      reel={reel}
                      onOpen={(picked) => openPlayer(picked, filtered)}
                      showCreator
                    />
                  ))}
                </div>
              ) : (
                <div className="rtv-empty">
                  <p className="rtv-empty-title"><SearchX size={14} aria-hidden="true" /> Nothing here yet</p>
                  <p className="rtv-empty-body">
                    {trimmedQuery
                      ? "No published reel matches that search yet."
                      : `No published reels match ${focusTitle.toLowerCase()} yet.`}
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

          {data?.live && !focused && <ReelsTvTopCreators />}

          {data?.live && allReels.length > 0 && !focused && (
            <>
              {trending ? (
                <ReelsTvSection section={trending} onOpen={(reel) => openPlayer(reel, trending.items)} />
              ) : (
                <section className="rtv-section">
                  <div className="rtv-section-head">
                    <div className="rtv-section-heading">
                      <h2 className="rtv-section-title">Trending Reels</h2>
                    </div>
                  </div>
                  <div className="rtv-empty">
                    <p className="rtv-empty-title"><Film size={14} aria-hidden="true" /> Nothing trending yet</p>
                    <p className="rtv-empty-body">
                      Trending fills up from real plays. No published reel has enough plays in the last few days to
                      rank here, so the row stays empty rather than showing numbers that aren't real.
                    </p>
                  </div>
                </section>
              )}

              {!featured && (
                <section className="rtv-section">
                  <div className="rtv-section-head">
                    <div className="rtv-section-heading">
                      <h2 className="rtv-section-title">
                        <Crown size={17} aria-hidden="true" /> Featured Baddies
                      </h2>
                    </div>
                    <Link to={CREATOR_DIRECTORY} className="rtv-section-link">View All →</Link>
                  </div>
                  <div className="rtv-empty">
                    <p className="rtv-empty-title"><Crown size={14} aria-hidden="true" /> No featured Baddies yet</p>
                    <p className="rtv-empty-body">
                      This row is hand-picked by the BaddieReels team from creators who chose to be discoverable.
                      Until the first picks are made, no profile is shown here.
                    </p>
                  </div>
                </section>
              )}

              {rest.map((section) => (
                <ReelsTvSection
                  key={section.key}
                  section={section}
                  onOpen={(reel) => openPlayer(reel, section.items)}
                />
              ))}
            </>
          )}
        </main>
      </div>

      <footer className="rtv-foot">
        <div className="rtv-wrap rtv-foot-inner">
          <div>
            <p className="rtv-brand-word">BaddieReels<em>.tv</em></p>
            <p className="rtv-foot-tag">
              Don't just watch. Tap in. Watch reels from women creators of every background, follow the ones
              you love, and every creator links back to their own profile.
            </p>
          </div>
          <div className="rtv-foot-links">
            <Link to="/reels">Watch Reels</Link>
            <Link to={CREATOR_DIRECTORY}>Baddies Worldwide</Link>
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

      {watching && (
        <ReelsTvPlayer
          items={watching.items}
          startId={watching.startId}
          user={user}
          onClose={() => setWatching(null)}
        />
      )}
    </div>
  );
}