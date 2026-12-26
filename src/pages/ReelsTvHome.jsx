import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Film, SearchX, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { reelCall } from "@/lib/reels";
import { canonicalFor } from "@/lib/canonical";
import ReelsTvPlayer from "@/components/reelstv/ReelsTvPlayer";
import ReelsTvHomeTopBar from "@/components/reelstv/home/ReelsTvHomeTopBar";
import ReelsTvHomeHero from "@/components/reelstv/home/ReelsTvHomeHero";
import ReelsTvHomeHeroVisual from "@/components/reelstv/home/ReelsTvHomeHeroVisual";
import ReelsTvHomePillars from "@/components/reelstv/home/ReelsTvHomePillars";
import ReelsTvHomeDiscovery from "@/components/reelstv/home/ReelsTvHomeDiscovery";
import ReelsTvHomeFooterCta from "@/components/reelstv/home/ReelsTvHomeFooterCta";
import { chipLabel } from "@/components/reelstv/home/ReelsTvHomeChips";
import ReelsTvReelGrid from "@/components/reelstv/home/ReelsTvReelGrid";
import ReelsTvCreatorStrip from "@/components/reelstv/home/ReelsTvCreatorStrip";
import ReelsTvAboutSection from "@/components/reelstv/home/ReelsTvAboutSection";
import ReelsTvHomeBottomNav from "@/components/reelstv/home/ReelsTvHomeBottomNav";
import "@/components/reelstv/reelstv.css";
import "@/components/reelstv/home/reelstv-home.css";
import "@/components/reelstv/home/reelstv-editorial.css";

const TITLE = "BaddieReels.tv | Where All The Baddies At";
const DESCRIPTION =
  "Watch short vertical reels from women creators of every background on BaddieReels.tv. Discover, watch, follow and get discovered — free to watch, no account needed.";
const HERO_IMAGE =
  "https://media.base44.com/images/public/6ab041b4a106539f0880807e/e48b9bdc8dc275e98a809e8421c9bc0b_generated_image.png";

// The grid shows the newest slice of the feed; the rest is one tap away.
const GRID_LIMIT = 12;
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

// The BaddieReels front door: one persistent bar, a hero that leads with a real
// featured reel, the real reel feed, real creator discovery, the creator value
// proposition and a closing call to action.
//
// Every reel and creator here comes from one deterministic server list, so a
// reel is shown once and only once, and a row that does not have enough real
// content behind it is left out rather than shown weakly.
export default function ReelsTvHome() {
  const { user } = useAuth();
  const searchRef = useRef(null);

  const location = useLocation();
  const [chip, setChip] = useState("for_you");
  // The menu's fixed search field arrives as ?q=…, so the field and the results
  // always describe the same search.
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get("q") || "");
  const [searchOpen, setSearchOpen] = useState(false);
  const [watching, setWatching] = useState(null);

  // This page carries its own five-tab bar on phones, so the app-wide one steps
  // aside while it is mounted.
  useEffect(() => {
    document.body.classList.add("rtvh-page-open");
    return () => document.body.classList.remove("rtvh-page-open");
  }, []);

  // A search submitted from the menu while this page is already open only
  // changes the address, so the field follows it.
  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get("q") || "");
  }, [location.search]);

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
  const allReels = useMemo(() => data?.all_reels || [], [data]);
  const roster = useMemo(() => data?.creators || [], [data]);

  const term = query.trim().toLowerCase();
  const searching = !!term;
  const defaultView = !searching && chip === "for_you";

  // The reel the page leads with: the first of the server's one ordered list
  // (creator-pinned, then newest). It is taken out of the grid below, so the
  // same reel never appears twice on the page.
  const featuredReel = allReels[0] || null;

  const reels = useMemo(() => {
    let list = defaultView ? allReels.filter((reel) => reel.id !== featuredReel?.id) : allReels;
    if (chip === "trending") {
      list = [...list]
        .filter((reel) => Number(reel.view_count || 0) > 0)
        .sort((a, b) => Number(b.view_count || 0) - Number(a.view_count || 0));
    }
    if (chip === "new") {
      list = [...list].sort((a, b) => String(b.created_date || "").localeCompare(String(a.created_date || "")));
    }
    if (TEXT_CATEGORIES.includes(chip)) list = list.filter((reel) => matchesText(reel, chip));
    if (term) list = list.filter((reel) => searchText(reel).includes(term));
    return list;
  }, [allReels, featuredReel, chip, term, defaultView]);

  const creators = useMemo(() => {
    const list = term
      ? roster.filter((creator) =>
          [creator.username, creator.display_name].filter(Boolean).join(" ").toLowerCase().includes(term)
        )
      : roster;
    return list.slice(0, 8);
  }, [roster, term]);

  // A creator row needs a real row's worth of people behind it. A single card is
  // not a discovery section, so it is hidden unless it is an exact search hit.
  const showCreators = creators.length >= 3 || (searching && creators.length > 0);

  const openPlayer = (reel, list) =>
    setWatching({ startId: reel.id, items: list && list.length ? list : allReels });

  const resetFilters = () => {
    setChip("for_you");
    setQuery("");
  };

  const onSearchOpen = (next) => {
    setSearchOpen(next);
    if (next) window.setTimeout(() => searchRef.current?.focus(), 40);
  };

  const loading = home.isPending;
  const notLive = data && data.live === false;

  const emptyCopy = (() => {
    if (searching) {
      return {
        title: "No matches for that search",
        body: `Nothing published matches “${query.trim()}” yet. Try a creator's handle, a hashtag or a category.`,
      };
    }
    if (chip === "trending") {
      return {
        title: "Nothing trending yet",
        body: "Trending fills up from real plays. No published reel has enough plays in the last few days to rank here.",
      };
    }
    if (chip !== "for_you") {
      return {
        title: `No ${chipLabel(chip)} reels yet`,
        body: "This category fills up as creators publish. Nothing appears until a real reel is approved for the feed.",
      };
    }
    return {
      title: "No reels published yet",
      body: "Every reel is reviewed before it goes live. Nothing is shown here until a real creator's reel has been approved — yours could be the first.",
    };
  })();

  return (
    <div className="rtv rtv-home">
      <div className="rtvh">
        <ReelsTvHomeTopBar
          user={user}
          query={query}
          onQuery={setQuery}
          searchOpen={searchOpen}
          onSearchOpen={onSearchOpen}
          inputRef={searchRef}
        />

        <main className="rtvh-main">
          <div className={defaultView ? "rtvh-hero-grid" : "rtvh-hero-grid rtvh-hero-grid-solo"}>
            <ReelsTvHomeHero signedIn={!!user} />
            {defaultView && (
              <ReelsTvHomeHeroVisual
                reel={featuredReel}
                onOpen={(reel) => openPlayer(reel, allReels)}
              />
            )}
          </div>

          {loading && (
            <div aria-busy="true" aria-live="polite">
              <div className="rtvh-skel-grid">
                {Array.from({ length: 9 }).map((_, index) => <span key={index} />)}
              </div>
            </div>
          )}

          {home.isError && (
            <div className="rtvh-empty" role="alert">
              <p className="rtvh-empty-title"><Film size={14} aria-hidden="true" /> The feed couldn't load</p>
              <p className="rtvh-empty-body">Nothing was lost. Try again in a moment.</p>
              <div className="rtvh-empty-actions">
                <button type="button" className="rtvh-cta" onClick={() => home.refetch()}>Try again</button>
              </div>
            </div>
          )}

          {notLive && (
            <p className="rtvh-notice">
              {data.reason === "reels_disabled"
                ? "BaddieReels isn't open to the public yet. Check back soon."
                : "BaddieReels is in limited testing right now. Public reels open once the team finishes review."}
            </p>
          )}

          <ReelsTvHomeDiscovery query={query} onQuery={setQuery} chip={chip} onChip={setChip} />

          {data?.live && (
            <>
              {reels.length > 0 && (
                <section aria-labelledby="rtvh-reels-title">
                  <div className="rtvh-head">
                    <div>
                      <h2 id="rtvh-reels-title" className="rtvh-head-title">
                        {searching ? `Results for “${query.trim()}”` : chipLabel(chip)}
                      </h2>
                      <p className="rtvh-head-sub" aria-live="polite">
                        {reels.length} {reels.length === 1 ? "reel" : "reels"}
                      </p>
                    </div>
                    <Link to="/reels" className="rtvh-head-link">Open feed</Link>
                  </div>
                  <ReelsTvReelGrid
                    reels={reels.slice(0, GRID_LIMIT)}
                    onOpen={(reel) => openPlayer(reel, reels)}
                  />
                </section>
              )}

              {reels.length === 0 && (
                <div className="rtvh-empty">
                  <p className="rtvh-empty-title"><SearchX size={14} aria-hidden="true" /> {emptyCopy.title}</p>
                  <p className="rtvh-empty-body">{emptyCopy.body}</p>
                  <div className="rtvh-empty-actions">
                    {searching || chip !== "for_you" ? (
                      <button type="button" className="rtvh-cta" onClick={resetFilters}>Back to For You</button>
                    ) : (
                      <Link to={user ? "/dashboard" : "/register"} className="rtvh-btn rtvh-btn-primary">
                        <UserPlus size={15} aria-hidden="true" /> Publish your first reel
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {showCreators && (
                <ReelsTvCreatorStrip
                  creators={creators}
                  viewer={user}
                  title={searching ? "Creators" : "Creators to follow"}
                  showAll={!searching}
                />
              )}
            </>
          )}

          <ReelsTvHomePillars signedIn={!!user} />
          <ReelsTvAboutSection />
          <ReelsTvHomeFooterCta signedIn={!!user} />
        </main>

        <footer className="rtvh-foot">
          <p className="rtvh-foot-brand">BaddieReels<em>.tv</em></p>
          <nav className="rtvh-foot-links" aria-label="Footer">
            <Link to="/reels">Watch Reels</Link>
            <Link to="/reels-tv/places">Baddies Worldwide</Link>
            <Link to="/pricing">Memberships</Link>
            <Link to="/help">Help</Link>
            <Link to="/privacy-policy">Privacy</Link>
            <Link to="/terms-of-use">Terms</Link>
          </nav>
          <p className="rtvh-foot-fine">
            Reels are published by their creators after review. Play counts are real plays, and no profile,
            follower count or verification badge is ever invented.
          </p>
        </footer>

        <ReelsTvHomeBottomNav user={user} />
      </div>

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
