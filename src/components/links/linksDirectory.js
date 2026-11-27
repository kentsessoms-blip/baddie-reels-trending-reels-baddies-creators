import { LayoutGrid, Link2, Martini } from "lucide-react";

// The three doors of the network. `auth` rows resolve to the dashboard once a
// member is signed in and to registration otherwise; `href` rows leave the app.
export const SECTIONS = [
  {
    key: "baddiepage",
    label: "BaddiePage",
    icon: LayoutGrid,
    sub: "A showcase page for your photos, socials, shop and fan access.",
    links: [
      { label: "Browse BaddiePages", to: "/baddiepages", note: "See a full showcase page end to end." },
      { label: "Create your BaddiePage", auth: true, note: "Claim your handle and publish in minutes." },
      { label: "Plans and pricing", to: "/pricing", note: "Start free, upgrade when you want more." },
    ],
  },
  {
    key: "clubs",
    label: "BaddieClubs",
    icon: Martini,
    sub: "The nightlife side of the network, on its own site.",
    links: [
      { label: "Visit BaddieClubs", href: "https://baddieclubs.com", note: "Nightlife, events and venues worldwide." },
      { label: "Explore cities", to: "/reels-tv/places", note: "Browse the network city by city." },
    ],
  },
  {
    key: "baddielinks",
    label: "BaddieLinks",
    icon: Link2,
    sub: "Link-in-bio pages, the free starting point for every creator.",
    links: [
      { label: "BaddieLinks home", to: "/baddielinks", note: "The link-in-bio platform for creators and businesses." },
      { label: "What is a link in bio?", to: "/link-in-bio", note: "How one link puts everything you do in one place." },
      { label: "Manage my links", to: "/dashboard?tab=links", note: "Reorder, style and track every link on your page." },
    ],
  },
];