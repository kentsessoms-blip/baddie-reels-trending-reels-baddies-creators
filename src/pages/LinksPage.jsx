import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import ReelsTvBottomNav from "@/components/reelstv/ReelsTvBottomNav";
import LinksDirectory from "@/components/links/LinksDirectory";
import "@/components/reelstv/reelstv.css";
import "@/components/links/links-directory.css";

// The network's main navigation hub: three clear sections that lead to
// BaddiePage, BaddieClubs and BaddieLinks.
export default function LinksPage() {
  const { user } = useAuth();
  const accountPath = user ? "/dashboard" : "/register";

  useSeoMeta({
    title: "Links | Every Baddie destination in one place",
    description:
      "BaddiePage, BaddieClubs and BaddieLinks in one place. Pick a section and go straight to the right place.",
    path: "/links",
  });

  return (
    <div className="rtv">
      <ReelsTvNav user={user} />

      <main className="rtv-wrap ld">
        <p className="rtv-hero-kicker">The Baddie network</p>
        <h1 className="ld-hero-title">
          Where are you<br />
          <span>headed?</span>
        </h1>
        <p className="rtv-page-lead">
          Three sections, one directory. Find the part of the network you came for and go straight there.
        </p>

        <LinksDirectory accountPath={accountPath} />

        <p className="rtv-foot-fine">
          Looking for the feed? <Link to="/reels-tv">Watch BaddieReels</Link>.
        </p>
      </main>

      <ReelsTvBottomNav active="links" user={user} />
    </div>
  );
}