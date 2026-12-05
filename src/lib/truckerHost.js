// BaddieTrucker's own domain and the page system that belongs to it.
//
// baddietrucker.com (and baddietruckers.com) is not a skin over BaddieReels: its
// root is the BaddieTrucker home, and the pages it links to carry the trucking
// navigation. Everything is derived from the request host, so baddiereels.tv and
// baddie.id keep rendering exactly what they render today.
export const TRUCKER_HOSTS = ["baddietrucker.com", "baddietruckers.com"];
export const TRUCKER_SITE = "https://baddietrucker.com";

function currentHost() {
  return typeof window === "undefined" ? "" : window.location.hostname;
}

export function normalizeHost(hostname) {
  return String(hostname || "").toLowerCase().replace(/^www\./, "");
}

export function isTruckerHost(hostname) {
  return TRUCKER_HOSTS.includes(normalizeHost(hostname ?? currentHost()));
}

// The plural spelling belongs to baddietruckers.com.
export function truckerBrandName(hostname) {
  return normalizeHost(hostname ?? currentHost()) === "baddietruckers.com" ? "BaddieTruckers" : "BaddieTrucker";
}

// On its own domain the trucker home is the root; everywhere else the network
// landing route keeps working.
export function truckerHomePath() {
  return isTruckerHost() ? "/" : "/baddietrucker";
}

export function truckerCanonical(pathname) {
  const path = String(pathname || "/").replace(/\/+$/, "") || "/";
  return isTruckerHost() ? `${TRUCKER_SITE}${path}` : `https://baddie.id${path}`;
}

// Paths that belong to the BaddieTrucker page system, used for canonical URLs.
export const TRUCKER_PATHS = new Set([
  "/",
  "/baddietrucker",
  "/trucker/discover",
  "/trucker/jobs",
  "/trucker/resources",
  "/trucker/about",
  "/trucker/contact",
  "/trucker/baddielink",
  "/trucker/settings",
]);

export function truckerNavItems() {
  return [
    { label: "Home", to: truckerHomePath() },
    { label: "About", to: "/trucker/about" },
    { label: "Discover", to: "/trucker/discover" },
    { label: "Jobs & Resources", to: "/trucker/jobs" },
    { label: "Resources", to: "/trucker/resources" },
    { label: "BaddieLink", to: "/trucker/baddielink" },
    { label: "Contact", to: "/trucker/contact" },
  ];
}

export function truckerFooterGroups() {
  return [
    {
      title: "Explore",
      links: [
        { label: "Home", to: truckerHomePath() },
        { label: "About", to: "/trucker/about" },
        { label: "Discover", to: "/trucker/discover" },
        { label: "Jobs & Resources", to: "/trucker/jobs" },
        { label: "Resources", to: "/trucker/resources" },
      ],
    },
    {
      title: "Your profile",
      links: [
        { label: "BaddieLink", to: "/trucker/baddielink" },
        { label: "Digital cards", to: "/tap" },
        { label: "Dashboard", to: "/dashboard" },
        { label: "Settings", to: "/trucker/settings" },
      ],
    },
    {
      title: "Community",
      links: [
        { label: "Ask Jasmine", to: "/jasmine" },
        { label: "Messages", to: "/messages" },
        { label: "Help", to: "/help" },
        { label: "Contact us", to: "/trucker/contact" },
      ],
    },
    {
      title: "Baddie network",
      links: [
        { label: "BaddieReels", to: "/reels" },
        { label: "BaddieLink hub", to: "/links" },
        { label: "Memberships", to: "/pricing" },
      ],
    },
  ];
}