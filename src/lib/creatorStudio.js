export const STUDIO_GROUPS = [
  { id: "overview", label: "Overview", tabs: [["summary", "Overview"]] },
  { id: "profile", label: "My BaddieLink", tabs: [["profile", "Edit profile"], ["identity", "Identity & sharing"], ["links", "Manage links"], ["import", "Import links"], ["templates", "Templates"], ["theme", "Design & theme"]] },
  { id: "reels", label: "Content & growth", tabs: [["reels", "My Reels"], ["crosspost", "Cross-post Reels"], ["broadcast", "Live Studio"], ["video", "Latest video"], ["featured", "Get featured"], ["analytics", "Profile analytics"], ["growth", "Video analytics"], ["followers", "Followers"]] },
  { id: "business", label: "Business", tabs: [["contacts", "Contacts"], ["bookings", "Bookings"], ["ai", "AI tools"], ["pro", "Membership & billing"]] },
  { id: "tap", label: "BaddieTap", tabs: [["mytap", "My Tap"], ["get-tap", "Get a Tap card"], ["card", "Connect a device"], ["mycards", "My cards"], ["tools", "QR & NFC tools"], ["orders", "Orders"]] },
];
export const STUDIO_TAB_IDS = STUDIO_GROUPS.flatMap(group => group.tabs.map(([id]) => id));
export function resolveStudioTab(tab) { return STUDIO_TAB_IDS.includes(tab) ? tab : "summary"; }
export function studioGroupFor(tab) { return STUDIO_GROUPS.find(group => group.tabs.some(([id]) => id === resolveStudioTab(tab))) || STUDIO_GROUPS[0]; }
