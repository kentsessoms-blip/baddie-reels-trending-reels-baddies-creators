import React from "react";
import { Link } from "react-router-dom";
import { Brain, LayoutGrid, Link2, Martini } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import ReelsTvBottomNav from "@/components/reelstv/ReelsTvBottomNav";
import LinksHubCard from "@/components/reelstv/LinksHubCard";
import "@/components/reelstv/reelstv.css";
import "@/components/reelstv/links-hub.css";

// The ecosystem's main destinations. In-app routes are used wherever one
// exists; BaddieClubs is its own site and Baddie AI lives in the dashboard.
const DESTINATIONS = [
  {
    key: "baddiepage",
    label: "BaddiePage",
    icon: LayoutGrid,
    to: "/baddiepages",
    note: "Showcase pages with photos, socials, shop and fan access.",
  },
  {
    key: "clubs",
    label: "BaddieClubs",
    icon: Martini,
    href: "https://baddieclubs.com",
    note: "Nightlife, events and venues around the world.",
  },
  {
    key: "links",
    label: "BaddieLinks",
    icon: Link2,
    to: "/links",
    note: "Free link-in-bio profiles for creators and businesses.",
  },
  {
    key: "ai",
    label: "Baddie AI",
    icon: Brain,
    to: "/dashboard?tab=ai",
    note: "Your AI assistant for bios, captions and content ideas.",
  },
];

export default function LinksHub() {
  const { user } = useAuth();

  useSeoMeta({
    title: "Baddie Links | Pick your destination",
    description:
      "Every part of the Baddie network in one place: BaddiePage, BaddieClubs, BaddieLinks and Baddie AI. Pick a destination and go.",
    path: "/destinations",
  });

  return (
    <div className="rtv">
      <ReelsTvNav user={user} />

      <main className="rtv-wrap lh">
        <p className="rtv-hero-kicker">The Baddie network</p>
        <h1 className="lh-title">
          Pick your<br />
          <span>destination.</span>
        </h1>
        <p className="rtv-page-lead">
          One network, four doors. Choose where you're headed and we'll take you there.
        </p>

        <div className="lh-grid">
          {DESTINATIONS.map((destination) => (
            <LinksHubCard key={destination.key} destination={destination} />
          ))}
        </div>

        <p className="rtv-foot-fine">
          Looking for the feed? <Link to="/reels-tv">Watch BaddieReels</Link>.
        </p>
      </main>

      <ReelsTvBottomNav active="links" user={user} />
    </div>
  );
}