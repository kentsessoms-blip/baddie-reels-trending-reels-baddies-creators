// Single canonical mobile navigation link list (Home first), shared by every
// page's hamburger menu. Privacy Policy and Terms of Use stay in footers only.
export const NAV_LINKS = [
  ["Home", "/"],
  ["Watch Reels", "/reels"],
  ["Discover creators", "/creators/discover"],
  ["BaddieLink", "/baddielink"],
  ["Creator Studio", "/dashboard"],
  ["BaddieTap", "/tap"],
  ["HBCU Baddies", "/hbcu-baddies"],
  ["BaddieTrucker", "/baddietrucker"],
  ["More communities", "/links"],
  ["BaddieVibes", "/vibes/welcome"],
  ["BaddiePage", "/baddiepages"],
  ["Features", "/features"],
  ["Pricing", "/pricing"],
  ["How it works", "/how-it-works"],
  ["Jasmine AI", "/jasmine"],
  ["Activate My Card", "/register-card"],
  ["Help Center", "/help"],
  ["Download App", "/download"],
];

export function getAccountLink(isAuthenticated) {
  return isAuthenticated ? ["My Studio", "/dashboard"] : ["Log in", "/login"];
}
