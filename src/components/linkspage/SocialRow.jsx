import React from "react";
import { Instagram, Youtube, Facebook, Twitter, Linkedin, Twitch, Music2 } from "lucide-react";

// Icon row built from the creator's real links. A network only appears when a
// link to it actually exists — never a placeholder for a network they lack.
const COLORS = {
  instagram: "linear-gradient(40deg,#fcad28,#ed2466,#8334bc)",
  youtube: "#df0324",
  linkedin: "#0a66c2",
  facebook: "#166fee",
  spotify: "#0b8344",
  twitch: "#8239ee",
  pinterest: "#c20a29",
  snapchat: "#ffea00",
  tiktok: "#0a0a0a",
  x: "#101014",
  threads: "#16161a",
};
const ICONS = {
  tiktok: Music2,
  instagram: Instagram,
  youtube: Youtube,
  facebook: Facebook,
  x: Twitter,
  linkedin: Linkedin,
  twitch: Twitch,
  spotify: Music2,
};

const ORDER = [
  "instagram",
  "tiktok",
  "youtube",
  "x",
  "facebook",
  "snapchat",
  "pinterest",
  "twitch",
  "linkedin",
  "spotify",
  "threads",
];

export default function SocialRow({ items, onOpen }) {
  const seen = new Set();
  const socials = [];
  items.forEach((link) => {
    if (!link.key || seen.has(link.key)) return;
    seen.add(link.key);
    socials.push(link);
  });
  socials.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  if (!socials.length) return null;

  return (
    <div className="lp-socials" aria-label="Social profiles">
      {socials.map((link) => {
        const Icon = ICONS[link.key] || GlobeFallback;
        return (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noreferrer noopener"
            className="lp-social"
            aria-label={link.label || link.key}
            style={{ background: COLORS[link.key], color: link.key === "snapchat" ? "#111" : "white" }}
            onClick={() => onOpen?.(link)}
          >
            <Icon aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}

function GlobeFallback(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18" />
    </svg>
  );
}
