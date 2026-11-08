// Appointment / scheduling services a creator can already add as a link.
// A profile carrying one of these gets a prominent "Book Now" button that opens
// that exact booking URL — no second booking system is introduced.
const BOOKING_HOSTS = [
  "booksy.com",
  "styleseat.com",
  "vagaro.com",
  "glossgenius.com",
  "fresha.com",
  "square.site",
  "squareup.com",
  "acuityscheduling.com",
  "as.me",
  "calendly.com",
  "cal.com",
  "schedulicity.com",
  "setmore.com",
  "appointlet.com",
  "housecallpro.com",
  "timetap.com",
  "mindbodyonline.com",
  "janeapp.com",
  "squire.com",
  "zcal.co",
  "youcanbook.me",
  "simplybook.me",
  "getbooked.com",
];

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function isBookingUrl(url) {
  if (typeof url !== "string" || !/^https:\/\//i.test(url)) return false;
  const host = hostOf(url);
  if (!host) return false;
  // A Square payment link is not a booking page.
  if (/squareup\.com/i.test(host) && /^\/pay(\/|$)/i.test(new URL(url).pathname)) return false;
  return BOOKING_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

/**
 * The first enabled link that points at a real appointment service, in the
 * creator's own link order. Returns null when they have not added one.
 */
export function findBookingLink(links = []) {
  return (Array.isArray(links) ? links : []).find(
    (link) => link && link.enabled !== false && link.category !== "reel" && isBookingUrl(link.url)
  ) || null;
}