// Single canonical mobile navigation link list (Home first), shared by every
// page's hamburger menu. Privacy Policy and Terms of Use stay in footers only.
export const NAV_LINKS = [
  ["Home", "/"],
  ["Links", "/destinations"],
  ["Profile", "/dashboard"],
  ["Baddie Reels", "/reels"],
  ["BaddiePage", "/baddiepages"],
  ["Features", "/features"],
  ["Pricing", "/pricing"],
  ["How it works", "/how-it-works"],
  ["Shop", "/tap"],
  ["Jasmine AI", "/jasmine"],
  ["Activate My Card", "/register-card"],
  ["Help Center", "/help"],
  ["Download App", "/download"],
];

export function getAccountLink(isAuthenticated) {
  return isAuthenticated ? ["My account", "/dashboard"] : ["Log in", "/login"];
}