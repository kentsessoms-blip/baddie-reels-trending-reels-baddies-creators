import React from "react";
import { Link } from "react-router-dom";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import "@/components/reelstv/reelstv.css";

const SECTIONS = [
  {
    title: "Who can post",
    copy: [
      "Reels come from creators with a BaddieReels creator profile. Verification requires human approval plus identity and age checks — a payment alone never grants a badge or publishing rights.",
      "You must be at least 18 to publish, and you must own the video you submit or have permission to use it.",
    ],
  },
  {
    title: "What gets published",
    copy: [
      "Every reel is reviewed before it reaches the public feed. Reels that are pending review stay off the homepage and out of the feed until a person approves them.",
      "We do not download, re-host or repost video from other platforms. Links to TikTok, Instagram, YouTube, Facebook and X play through those platforms' own embeds.",
    ],
  },
  {
    title: "Not allowed",
    copy: [
      "Content that sexualizes minors, depicts non-consensual acts, harasses or threatens people, promotes violence, or breaks copyright.",
      "Impersonation, fake verification claims, bought followers, and misleading sponsored content presented as organic.",
    ],
  },
  {
    title: "Reporting and takedowns",
    copy: [
      "Every reel and profile can be reported from the player or the profile page. Reports go to a review queue, and we action or dismiss each one.",
      "If you own a video and believe it was posted without permission, send a copyright complaint with the reel link and proof of ownership. We remove reported content while a complaint is reviewed.",
    ],
  },
  {
    title: "Honest numbers",
    copy: [
      "View counts are real, de-duplicated plays. A reel with only a handful of plays shows \"New\" instead of a number.",
      "Follower counts come from real follows, and verification badges are only shown where an admin actually granted them.",
    ],
  },
];

export default function CommunityGuidelines() {
  useSeoMeta({
    title: "Community Guidelines | BaddieReels.tv",
    description: "How BaddieReels.tv handles posting, review, reporting, copyright and honest numbers.",
    siteName: "BaddieReels.tv",
    path: "/community-guidelines",
  });

  return (
    <div className="rtv">
      <ReelsTvNav />
      <main className="rtv-wrap rtv-page rtv-legal">
        <h1>Community Guidelines</h1>
        <p className="rtv-page-lead">
          BaddieReels.tv is for creators to be seen and for viewers to enjoy the work. These rules keep it that way.
        </p>
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.copy.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        ))}
        <p style={{ marginTop: 26 }}>
          <Link to="/terms-of-use" style={{ color: "#fa2d9b", fontWeight: 800 }}>Terms of Use</Link>
          {" · "}
          <Link to="/privacy-policy" style={{ color: "#fa2d9b", fontWeight: 800 }}>Privacy Policy</Link>
        </p>
      </main>
    </div>
  );
}