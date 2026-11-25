// Domain-aware branding.
//
// A host with its own identity (Baddie Reels, BaddieTrucker) gets its own titles
// and social metadata, computed from the route. Every other host — baddielink.me
// included — is untouched: brandingForHost returns null and nothing is changed.

// A title or description carrying the other brand is the thing that must never
// survive on a branded host.
const OTHER_BRAND = /baddie\s*link/i;

const VIBES_BRANDING = {
  siteName: "Baddie Reels",
  rootTitle: "Baddie Reels | Short Videos, Reels & Baddie Creators",
  description:
    "Watch, create and share short videos on Baddie Reels: reels and vibes from Baddie creators, trending creators and categories to explore.",
  robots: "noindex, nofollow",
  routeNames: {},
};

// baddiereels.com is the reels landing page: its own brand, indexable, with
// the pages it links to named in the title.
const REELS_LANDING_BRANDING = {
  siteName: "Baddie Reels",
  rootTitle: "Baddie Reels | Watch, Post & Tap In",
  description:
    "Baddie Reels is the short-video side of BaddieLink: watch reels from Baddie creators, post your own, and let every video lead back to your profile, links and store.",
  robots: null,
  routeNames: {
    "/reels": "Reels",
    "/register": "Create Your Profile",
    "/login": "Log In",
    "/pricing": "Pricing",
  },
};

// baddiereels.tv and baddiereels.com serve the reels platform as their main page.
const REELS_TV_BRANDING = {
  siteName: "BaddieReels.tv",
  rootTitle: "BaddieReels.tv | Where All The Baddies At",
  description:
    "Watch short vertical reels from Baddie creators on BaddieReels.tv. Discover, watch, follow and get discovered.",
  robots: null,
  routeNames: {
    "/reels": "Watch Reels",
    "/reels-tv/plans": "Memberships",
    "/reels-tv/places": "Baddies Worldwide",
    "/community-guidelines": "Community Guidelines",
    "/register": "Join Now",
    "/login": "Log In",
    "/privacy-policy": "Privacy Policy",
    "/terms-of-use": "Terms of Use",
  },
};

function truckerBranding(siteName) {
  return {
    siteName,
    rootTitle: `${siteName} | Women in Trucking & Female Truck Drivers`,
    description: `Join ${siteName}, a community for women in trucking. Connect with female truck drivers and owner operators, share trucking resources, and build your digital business card.`,
    robots: null,
    // Page name first, so /register reads "Register | BaddieTrucker".
    routeNames: {
      "/register": "Register",
      "/login": "Log In",
      "/tap": "Digital Cards",
      "/register-card": "Register a Card",
      "/help": "Help",
      "/privacy-policy": "Privacy Policy",
      "/terms-of-use": "Terms of Use",
      "/dashboard": "Dashboard",
    },
  };
}

export function brandingForHost(hostname) {
  const host = String(hostname || "").toLowerCase().replace(/^www\./, "");
  if (host === "baddiereels.com" || host === "baddiereels.tv") return REELS_TV_BRANDING;
  if (host === "baddievibes.tv") return VIBES_BRANDING;
  if (host === "baddietrucker.com") return truckerBranding("BaddieTrucker");
  if (host === "baddietruckers.com") return truckerBranding("BaddieTruckers");
  return null;
}

export function preferredTitle(branding, pathname) {
  const path = String(pathname || "/").replace(/\/+$/, "") || "/";
  const pageName = branding.routeNames?.[path];
  return pageName ? `${pageName} | ${branding.siteName}` : branding.rootTitle;
}

function setMeta(selector, attrName, key, content, { alwaysForce = false } = {}) {
  let node = document.querySelector(selector);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attrName, key);
    node.setAttribute("content", content);
    document.head.appendChild(node);
    return;
  }
  const current = node.getAttribute("content") || "";
  const stale = !current.trim() || OTHER_BRAND.test(current);
  if (alwaysForce || stale) {
    if (current !== content) node.setAttribute("content", content);
  }
}

/** Re-asserts a host's branding for the given route. */
export function applyDomainBranding(branding, pathname) {
  if (!branding || typeof document === "undefined") return;

  const wanted = preferredTitle(branding, pathname);
  const token = branding.siteName.replace(/[^a-z]/gi, "").toLowerCase();
  const carriesBrand = (value) =>
    String(value || "").replace(/[^a-z]/gi, "").toLowerCase().includes(token);

  // Keep an honest page-level title that already belongs to this site; replace
  // anything empty or carrying the other brand.
  if (!document.title.trim() || !carriesBrand(document.title) || OTHER_BRAND.test(document.title)) {
    if (document.title !== wanted) document.title = wanted;
  }
  const siteTitle = document.title;

  setMeta('meta[property="og:title"]', "property", "og:title", siteTitle);
  setMeta('meta[name="twitter:title"]', "name", "twitter:title", siteTitle);
  setMeta('meta[name="description"]', "name", "description", branding.description);
  setMeta('meta[property="og:description"]', "property", "og:description", branding.description);
  setMeta('meta[name="twitter:description"]', "name", "twitter:description", branding.description);

  // The site name belongs to the domain, not to a page.
  setMeta('meta[property="og:site_name"]', "property", "og:site_name", branding.siteName, { alwaysForce: true });
  setMeta('meta[name="application-name"]', "name", "application-name", branding.siteName, { alwaysForce: true });

  // A branded host is its own canonical host. Its pages must never declare
  // baddie.id or the base44.app address, or the site hands its ranking away.
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    const origin = window.location.origin;
    const href = canonical.getAttribute("href") || "";
    if (href.includes(".base44.app") || !href.startsWith(origin)) {
      const path = String(pathname || "/").replace(/\/+$/, "") || "/";
      canonical.setAttribute("href", `${origin}${path}`);
    }
  }

  if (branding.robots) {
    setMeta('meta[name="robots"]', "name", "robots", branding.robots, { alwaysForce: true });
  }
}