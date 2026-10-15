import React, { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { VIBES_PAGE_META } from "@/lib/vibesRoutes";
import useVibesFeed from "@/components/vibes/feed/useVibesFeed";
import VibesFeedHeader from "@/components/vibes/feed/VibesFeedHeader";
import VibesBottomNav from "@/components/vibes/feed/VibesBottomNav";
import VibesSnapFeed from "@/components/vibes/feed/VibesSnapFeed";
import VibesFeedState from "@/components/vibes/feed/VibesFeedState";
import VibesCreateSheet from "@/components/vibes/feed/VibesCreateSheet";
import VibesActionSheet from "@/components/vibes/feed/VibesActionSheet";
import VibesWelcomeHero from "@/components/vibes/VibesWelcomeHero";
import "@/components/vibes/feed/VibesFeed.css";

export default function BaddieVibes() {
  const { user } = useAuth();
  const [tab, setTab] = useState("newest");
  const [showWelcome, setShowWelcome] = useState(true);
  const [creating, setCreating] = useState(false);
  const [action, setAction] = useState(null);
  const feed = useVibesFeed(tab);
  useSeoMeta(VIBES_PAGE_META["/vibes"]);
  const failed = feed.isError || !!feed.data?.error;
  if (showWelcome) {
    return <div className="vf-shell" data-baddievibes-feed>
      <VibesWelcomeHero onWatch={() => setShowWelcome(false)} />
    </div>;
  }

  return <div className="vf-shell" data-baddievibes-feed>
    <main className="vf-stage">
      <VibesFeedHeader tab={tab} onTab={setTab} />
      {!feed.isPending && !failed && feed.items.length
        ? <VibesSnapFeed key={tab} items={feed.items} tab={tab} user={user} blocked={creating || !!action} onAction={(type, vibe) => setAction({ type, vibe })} />
        : <VibesFeedState loading={feed.isPending} error={failed} restricted={feed.data?.restricted} trending={tab === "trending"} onRetry={feed.refetch} onCreate={() => setCreating(true)} />}
    </main>
    <VibesBottomNav user={user} onCreate={() => setCreating(true)} />
    <VibesCreateSheet open={creating} user={user} onClose={() => setCreating(false)} />
    <VibesActionSheet action={action} onClose={() => setAction(null)} />
  </div>;
}