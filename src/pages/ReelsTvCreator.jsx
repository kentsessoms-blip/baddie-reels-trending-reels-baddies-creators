import PausedProfileBanner from '@/components/profile/PausedProfileBanner';
import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, FileText, Film, LayoutGrid, Link2, Loader2, Nfc, Pencil, Play, QrCode, SearchX, Share2, ShoppingBag } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { reelCall, reelDeviceType } from "@/lib/reels";
import { canonicalFor } from "@/lib/canonical";
import { profileUrl } from "@/lib/profileUrl";
import { isTruckerHost, truckerBrandName } from "@/lib/truckerHost";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import ReelsTvBottomNav from "@/components/reelstv/ReelsTvBottomNav";
import ReelsTvReelCard from "@/components/reelstv/ReelsTvReelCard";
import ReelsTvPlayer from "@/components/reelstv/ReelsTvPlayer";
import LinksPageView,{usePageDesign} from "@/components/linkspage/LinksPageView";
import {isBaddieLinkHost} from "@/lib/baddielinkHost";
import ReelsTvCreatorHeader from "@/components/reelstv/creator/ReelsTvCreatorHeader";
import ReelsTvCreatorLinks from "@/components/reelstv/creator/ReelsTvCreatorLinks";
import ReelsTvCreatorPortfolio from "@/components/reelstv/creator/ReelsTvCreatorPortfolio";
import ProfileStorefront from "@/components/profile/storefront/ProfileStorefront";
import MobileCreatorMenu from '@/components/mobile/MobileCreatorMenu';
import ProfileMediaKitPanel from "@/components/profile/mediakit/ProfileMediaKitPanel";
import SmartReplyPanel from "@/components/profile/smartreply/SmartReplyPanel";
import PublicProfileQr from "@/components/PublicProfileQr";
import ProfileHubTabs from "@/components/profile/hub/ProfileHubTabs";
import QuickProfileEdit from "@/components/reelstv/creator/QuickProfileEdit";
import "@/components/reelstv/reelstv.css";
import "@/components/reelstv/creator/creator-hub.css";

const TABS = [
  { key: "reels", label: "Reels", icon: Play },
  { key: "portfolio", label: "Portfolio", icon: LayoutGrid },
  { key: "links", label: "BaddieLink", icon: Link2 },
  { key: "shop", label: "Shop", icon: ShoppingBag },
  { key: "media-kit", label: "Media kit", icon: FileText },
  { key: "tap", label: "BaddieTap", icon: Nfc },
];

function readTab() {
  const requested = new URLSearchParams(window.location.search).get("tab");
  return TABS.some((tab) => tab.key === requested) ? requested : "reels";
}

// One canonical creator profile for the whole Baddie ecosystem.
//
// Reels discovery, a BaddieLink link-in-bio and a BaddieTap card all open this
// page, and its tabs cover the four surfaces: the reels the creator published,
// their BaddieLink, their shop and their BaddieTap. Every field comes from the
// public profile projection and the published-reel feed, so a visitor only ever
// sees what the creator released and the privacy rules allow.
export default function ReelsTvCreator() {
  const { user } = useAuth();
  const { username: rawUsername } = useParams();
  const username = String(rawUsername || "").replace(/^@/, "").toLowerCase();
  const [watching, setWatching] = useState(null);
  const [tab, setTab] = useState(readTab);
  const [editOpen, setEditOpen] = useState(false);
  const [memberMenu, setMemberMenu] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [productCount, setProductCount] = useState(0);

  const profileQuery = useQuery({
    queryKey: ["reels-creator", username, user?.id || "guest"],
    // A missing handle answers 404 with a JSON body; that body is the page's
    // "no creator here" state rather than a failed load.
    queryFn: async () => {
      try {
        return await reelCall("getPublicProfile", { username, source: "direct", device_type: reelDeviceType() });
      } catch (error) {
        const payload = error?.response?.data;
        if (payload?.error) return payload;
        throw error;
      }
    },
    enabled: !!username,
    staleTime: 30000,
    retry: false,
  });

  const data = profileQuery.data;
  const profile = data?.profile;
  const restricted = !!data?.restricted;
  const isLink = isBaddieLinkHost() || /^(www\.)?baddie\.id$/i.test(window.location.hostname);
  const cardSettings=usePageDesign(isLink&&!restricted?profile:null);
  const isOwner = !!user?.id && user.id === profile?.created_by_id;

  const reelsQuery = useQuery({
    queryKey: ["reels-creator-feed", username, user?.id || "guest"],
    queryFn: () => reelCall("getReelsFeed", { search: username }),
    enabled: !!username && !!profile && !restricted,
    staleTime: 30000,
    retry: false,
  });

  // The feed search matches usernames loosely; the page keeps only this
  // creator's own published reels.
  const reels = useMemo(
    () => (reelsQuery.data?.items || []).filter((reel) => String(reel.creator?.username || "").toLowerCase() === username),
    [reelsQuery.data, username]
  );

  const links = useMemo(
    () => (data?.links || []).filter((link) => link.enabled !== false && !["reel", "promo"].includes(link.category)),
    [data?.links]
  );

  // Promo cards are the creator's own shop offers — real records, never invented.
  const promos = useMemo(
    () => (data?.links || []).filter((link) => link.enabled !== false && link.category === "promo"),
    [data?.links]
  );

  // The same canonical creator profile, presented under the host's own brand:
  // on BaddieTrucker's domain the title names BaddieTrucker, never BaddieReels.
  const brandName = isLink ? "BaddieLink" : isTruckerHost() ? truckerBrandName() : "BaddieReels.tv";

  useSeoMeta({
    title: profile
      ? `${profile.display_name || profile.username} (@${profile.username}) | ${brandName}`
      : `Creator | ${brandName}`,
    description:
      profile?.bio?.slice(0, 160) ||
      (isTruckerHost()
        ? `View @${username}'s BaddieTrucker profile, links and digital card.`
        : `Watch reels from @${username} on BaddieReels.tv.`),
    image: profile?.photo_url,
    siteName: brandName,
    canonicalUrl: canonicalFor(window.location.pathname),
  });

  const notFound = !!data?.error || (!profileQuery.isPending && !profileQuery.isError && !profile);

  // Stripe sends the supporter to the receipt page after a tip. This page only
  // ever reports a cancellation; confirmation comes from the Stripe webhook.
  const [tipReturn] = useState(() => new URLSearchParams(window.location.search).get("tip"));

  const shareUrl = profile ? profileUrl(profile.username) : "";

  // Tabs live in the URL, so a shared link or a refresh lands on the same tab
  // and Back still returns to the page the visitor came from.
  const chooseTab = (key) => {
    setTab(key);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", key);
    window.history.replaceState(null, "", url);
  };

  const shareProfile = async () => {
    if (!shareUrl) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: profile?.display_name || `@${username}`, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      // A dismissed share sheet is not an error worth surfacing.
    }
  };

  return (
    <div className="rtv">
      <ReelsTvNav user={user} active="" />

      <main className="rtv-wrap rtv-creator-main">
        {user && user.id === profile?.created_by_id && <PausedProfileBanner profile={profile} />}
        <Link to="/reels-tv" className="rtv-creator-back">
          <ArrowLeft size={15} aria-hidden="true" /> All reels
        </Link>

        {profileQuery.isPending && (
          <div className="rtv-empty" role="status">
            <p className="rtv-empty-title">
              <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading creator
            </p>
          </div>
        )}

        {notFound && (
          <div className="rtv-empty">
            <p className="rtv-empty-title"><SearchX size={14} aria-hidden="true" /> No creator at that handle</p>
            <p className="rtv-empty-body">The handle @{username || "unknown"} doesn't match a BaddieReels creator.</p>
            <Link to="/reels-tv/places" className="rtv-empty-cta">Browse creators</Link>
          </div>
        )}

        {profileQuery.isError && (
          <div className="rtv-empty">
            <p className="rtv-empty-title"><Film size={14} aria-hidden="true" /> This profile couldn't load</p>
            <p className="rtv-empty-body">Nothing was lost. Try again in a moment.</p>
            <button type="button" className="rtv-empty-cta" onClick={() => profileQuery.refetch()}>Try again</button>
          </div>
        )}

        {restricted && profile && (
          <div className="rtv-empty" style={{ marginTop: 14 }}>
            <p className="rtv-empty-title"><Film size={14} aria-hidden="true" /> @{profile.username} isn't public right now</p>
            <p className="rtv-empty-body">
              {data.paused
                ? "This creator has paused their profile."
                : data.is_age_restricted
                  ? "This profile is for adults only and opens after an age check."
                  : "This profile is private and opens for approved viewers only."}
            </p>
            <Link to={`/profile/${encodeURIComponent(profile.username)}`} className="rtv-empty-cta">Open the profile</Link>
          </div>
        )}

        {profile && !restricted && (
          <>
            {tipReturn === "received" && (
              <p className="rtv-notice rtv-tip-notice" role="status">
                Thanks for supporting @{profile.username}. Your tip is confirmed on the Stripe receipt page.
              </p>
            )}
            {tipReturn === "canceled" && (
              <p className="rtv-notice rtv-tip-notice" role="status">
                That tip was not completed, so nothing was charged.
              </p>
            )}

            {isLink ? <LinksPageView hub key={profile.id} profile={profile} settings={cardSettings} links={data.links || []} shareUrl={shareUrl} onShop={()=>chooseTab("shop")} /> : <ReelsTvCreatorHeader profile={profile} viewer={user} />}

            {isOwner && (
              <div className="rtv-owner-actions">
                <button type="button" className="rtv-btn rtv-btn-ghost" aria-haspopup="dialog" onClick={() => setMemberMenu(true)}>Profile menu</button>
                <MobileCreatorMenu mode={memberMenu ? 'profile' : null} close={() => setMemberMenu(false)} user={user} profile={profile} />
                <button
                  type="button"
                  className="rtv-btn rtv-btn-primary"
                  onClick={() => setEditOpen((open) => !open)}
                  aria-expanded={editOpen}
                >
                  <Pencil size={15} aria-hidden="true" /> {editOpen ? "Close editor" : "Edit profile"}
                </button>
                <Link to="/creator/earnings" className="rtv-btn rtv-btn-ghost">
                  View earnings and payouts
                </Link>
              </div>
            )}

            {isOwner && editOpen && (
              <QuickProfileEdit
                profile={profile}
                onSaved={() => {
                  setEditOpen(false);
                  profileQuery.refetch();
                }}
                onCancel={() => setEditOpen(false)}
              />
            )}

            {isOwner && <SmartReplyPanel profile={profile} />}

            <ProfileHubTabs items={TABS} active={tab} onSelect={chooseTab} />

            {tab === "reels" && (
              <section className="rtv-section" aria-labelledby="rtv-creator-reels">
                <div className="rtv-section-head">
                  <div className="rtv-section-heading">
                    <h2 id="rtv-creator-reels" className="rtv-section-title">
                      <Play size={17} aria-hidden="true" /> Reels
                    </h2>
                    <p className="rtv-section-sub">
                      {reels.length} published {reels.length === 1 ? "reel" : "reels"}
                    </p>
                  </div>
                </div>

                {reels.length > 0 ? (
                  <div className="rtv-reel-row">
                    {reels.map((reel) => (
                      <ReelsTvReelCard
                        key={reel.id}
                        reel={reel}
                        onOpen={(picked) => setWatching({ startId: picked.id, items: reels })}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rtv-empty">
                    <p className="rtv-empty-title"><Film size={14} aria-hidden="true" /> No published reels yet</p>
                    <p className="rtv-empty-body">
                      Reels appear here after they are approved for the feed. Nothing is shown until one of this
                      creator's reels goes live.
                    </p>
                  </div>
                )}
              </section>
            )}

            {tab === "portfolio" && (
              <ReelsTvCreatorPortfolio profile={profile} links={links} portfolio={data.portfolio || []} />
            )}

            {tab === "links" && (
              <>
                <ReelsTvCreatorLinks links={links} />
                <p className="rtv-tips-link">
                  <Link to={isBaddieLinkHost()? "/"+encodeURIComponent(profile.username):`/link/${encodeURIComponent(profile.username)}`}>Open the full BaddieLink page</Link>
                </p>
              </>
            )}

            {tab === "shop" && (
              <section className="rtv-section" aria-labelledby="rtv-creator-shop">
                <div className="rtv-section-head">
                  <div className="rtv-section-heading">
                    <h2 id="rtv-creator-shop" className="rtv-section-title">
                      <ShoppingBag size={17} aria-hidden="true" /> Shop
                    </h2>
                    <p className="rtv-section-sub">What @{profile.username} is selling</p>
                  </div>
                </div>

                <ProfileStorefront profile={profile} isOwner={isOwner} onCount={setProductCount} />

                {profile.store_url || promos.length > 0 ? (
                  <div className="rtv-hub-stack" style={{ marginTop: 12 }}>
                    {profile.store_url && (
                      <a className="rtv-hub-offer" href={profile.store_url} target="_blank" rel="noreferrer">
                        <span className="rtv-hub-offer-title">
                          <ShoppingBag size={16} aria-hidden="true" /> Open the store
                        </span>
                        <span className="rtv-hub-offer-line">Shop everything @{profile.username} sells</span>
                      </a>
                    )}
                    {promos.map((promo) => (
                      <div key={promo.id} className="rtv-hub-offer">
                        <p className="rtv-hub-offer-title">{promo.promo_headline || promo.label}</p>
                        {promo.promo_supporting_line && (
                          <p className="rtv-hub-offer-line">{promo.promo_supporting_line}</p>
                        )}
                        {promo.promo_button_url && (
                          <a className="rtv-btn rtv-btn-primary" href={promo.promo_button_url} target="_blank" rel="noreferrer">
                            {promo.promo_button_label || "Learn more"}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : !productCount ? (
                  <div className="rtv-empty">
                    <p className="rtv-empty-title"><ShoppingBag size={14} aria-hidden="true" /> No shop yet</p>
                    <p className="rtv-empty-body">
                      @{profile.username} hasn't added a store or an offer. Nothing is listed here until they do.
                    </p>
                  </div>
                ) : null}
              </section>
            )}

            {tab === "media-kit" && (
              <section className="rtv-section" aria-labelledby="rtv-creator-media-kit">
                <div className="rtv-section-head">
                  <div className="rtv-section-heading">
                    <h2 id="rtv-creator-media-kit" className="rtv-section-title">
                      <FileText size={17} aria-hidden="true" /> Media kit
                    </h2>
                    <p className="rtv-section-sub">Numbers, offers and a way to reach @{profile.username}</p>
                  </div>
                </div>

                <ProfileMediaKitPanel profile={profile} isOwner={isOwner} />
              </section>
            )}

            {tab === "tap" && (
              <section className="rtv-section" aria-labelledby="rtv-creator-tap">
                <div className="rtv-section-head">
                  <div className="rtv-section-heading">
                    <h2 id="rtv-creator-tap" className="rtv-section-title">
                      <Nfc size={17} aria-hidden="true" /> BaddieTap
                    </h2>
                    <p className="rtv-section-sub">The card that opens this profile</p>
                  </div>
                </div>

                <div className="rtv-hub-tap">
                  <p className="rtv-hub-tap-lead">
                    Tap @{profile.username}'s BaddieTap card on a phone, or scan its code, and it opens this same
                    profile.
                  </p>
                  <div className="rtv-hub-tap-actions">
                    <button type="button" className="rtv-btn rtv-btn-primary" onClick={shareProfile}>
                      {copied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
                      {copied ? "Link copied" : "Share profile"}
                    </button>
                    <button type="button" className="rtv-btn rtv-btn-ghost" onClick={() => setQrOpen(true)}>
                      <QrCode size={15} aria-hidden="true" /> Show QR
                    </button>
                  </div>
                  <p className="rtv-hub-tap-url">{shareUrl}</p>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <ReelsTvBottomNav active="profile" user={user} />

      {watching && (
        <ReelsTvPlayer
          items={watching.items}
          startId={watching.startId}
          user={user}
          onClose={() => setWatching(null)}
        />
      )}

      <PublicProfileQr
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={shareUrl}
        displayName={profile?.display_name || username}
      />
    </div>
  );
}