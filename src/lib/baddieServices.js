// Baddie.Card service catalog + auto-detection
// Each service: key, label, emoji, category, match (regex against URL), urlPrefix (optional)

export const SERVICE_CATALOG = [
  // ---- Main Social ----
  { key: "instagram", label: "Instagram", emoji: "📸", category: "social", match: /instagram\.com|instagr\.am/i, urlPrefix: "https://instagram.com/" },
  { key: "tiktok", label: "TikTok", emoji: "🎵", category: "social", match: /tiktok\.com/i, urlPrefix: "https://tiktok.com/@" },
  { key: "douyin", label: "Douyin", emoji: "🎶", category: "social", match: /douyin\.com|iesdouyin\.com/i, urlPrefix: "https://www.douyin.com/user/" },
  { key: "snapchat", label: "Snapchat", emoji: "👻", category: "social", match: /snapchat\.com|snap\.com/i, urlPrefix: "https://snapchat.com/add/" },
  { key: "facebook", label: "Facebook", emoji: "👍", category: "social", match: /facebook\.com|fb\.com/i, urlPrefix: "https://facebook.com/" },
  { key: "youtube", label: "YouTube", emoji: "▶", category: "social", match: /youtube\.com|youtu\.be/i, urlPrefix: "https://youtube.com/@" },
  { key: "threads", label: "Threads", emoji: "🧵", category: "social", match: /threads\.net|threads\.com/i, urlPrefix: "https://www.threads.com/@" },
  { key: "x", label: "X / Twitter", emoji: "✕", category: "social", match: /twitter\.com|x\.com/i, urlPrefix: "https://x.com/" },
  { key: "pinterest", label: "Pinterest", emoji: "📌", category: "social", match: /pinterest\.com|pin\.it/i, urlPrefix: "https://pinterest.com/" },
  { key: "reddit", label: "Reddit", emoji: "🤖", category: "social", match: /reddit\.com/i, urlPrefix: "https://reddit.com/user/" },
  { key: "linkedin", label: "LinkedIn", emoji: "in", category: "social", match: /linkedin\.com/i, urlPrefix: "https://linkedin.com/in/" },
  { key: "bluesky", label: "Bluesky", emoji: "☁️", category: "social", match: /bsky\.app|bluesky\.com/i, urlPrefix: "https://bsky.app/profile/" },
  { key: "discord", label: "Discord", emoji: "💬", category: "social", match: /discord\.gg|discord\.com/i, urlPrefix: "https://discord.gg/" },
  { key: "twitch", label: "Twitch", emoji: "🎮", category: "social", match: /twitch\.tv/i, urlPrefix: "https://twitch.tv/" },

  { key: "lemon8", label: "Lemon8", emoji: "🍋", category: "social", match: /lemon8-app\.com|lemon8\.com/i, urlPrefix: "https://www.lemon8-app.com/@" },
  { key: "bereal", label: "BeReal", emoji: "📷", category: "social", match: /bere\.al|bereal\.com/i, urlPrefix: "https://bere.al/" },
  { key: "kick", label: "Kick", emoji: "👾", category: "social", match: /kick\.com/i, urlPrefix: "https://kick.com/" },
  { key: "clapper", label: "Clapper", emoji: "🎥", category: "social", match: /clapperapp\.com/i, urlPrefix: "https://clapperapp.com/" },
  { key: "roblox", label: "Roblox", emoji: "🎮", category: "social", match: /roblox\.com/i, urlPrefix: "https://www.roblox.com/users/" },
  { key: "steam", label: "Steam", emoji: "🎮", category: "social", match: /steamcommunity\.com|steampowered\.com/i, urlPrefix: "https://steamcommunity.com/id/" },
  { key: "xbox", label: "Xbox", emoji: "🎮", category: "social", match: /xbox\.com/i, urlPrefix: "https://www.xbox.com/" },
  { key: "playstation", label: "PlayStation", emoji: "🎮", category: "social", match: /playstation\.com|psnprofiles\.com/i, urlPrefix: "https://www.playstation.com/" },

  // ---- Messaging & Contact ----
  { key: "call", label: "Call Me", emoji: "📞", category: "contact", match: /^tel:/i, urlPrefix: "tel:" },
  { key: "text", label: "Text Me", emoji: "💬", category: "contact", match: /^sms:|^smsto:/i, urlPrefix: "sms:" },
  { key: "email", label: "Email Me", emoji: "✉️", category: "contact", match: /^mailto:/i, urlPrefix: "mailto:" },
  { key: "whatsapp", label: "WhatsApp", emoji: "🟢", category: "contact", match: /wa\.me|whatsapp\.com/i, urlPrefix: "https://wa.me/" },
  { key: "wechat", label: "WeChat", emoji: "🟩", category: "contact", match: /wechat\.com|weixin\.qq\.com/i, urlPrefix: "https://weixin.qq.com/" },
  { key: "messenger", label: "Messenger", emoji: "💌", category: "contact", match: /m\.me|facebook\.com\/messages/i, urlPrefix: "https://m.me/" },
  { key: "telegram", label: "Telegram", emoji: "✈️", category: "contact", match: /t\.me|telegram\.me/i, urlPrefix: "https://t.me/" },
  { key: "signal", label: "Signal", emoji: "💬", category: "contact", match: /signal\.me|signal\.group|signal\.org/i, urlPrefix: "https://signal.me/" },
  { key: "facetime", label: "FaceTime", emoji: "📹", category: "contact", match: /^facetime:/i, urlPrefix: "facetime:" },
  { key: "vcard", label: "Save My Contact", emoji: "👤", category: "contact", match: /\.vcf$/i },

  // ---- Creator / Influencer ----
  { key: "linktree", label: "Linktree", emoji: "🌳", category: "creator", match: /linktr\.ee/i, urlPrefix: "https://linktr.ee/" },
  { key: "beacons", label: "Beacons", emoji: "🟣", category: "creator", match: /beacons\.ai/i, urlPrefix: "https://beacons.ai/" },
  { key: "stanstore", label: "Stan Store", emoji: "🛒", category: "creator", match: /stan\.store/i, urlPrefix: "https://stan.store/" },
  { key: "ltk", label: "LTK", emoji: "🛍️", category: "creator", match: /ltk\.app|liketk\.it/i, urlPrefix: "https://ltk.app/" },
  { key: "shopmy", label: "ShopMy", emoji: "🛍️", category: "creator", match: /shopmy\.us|shopmy\.com/i, urlPrefix: "https://shopmy.us/" },
  { key: "amazon", label: "Amazon Storefront", emoji: "📦", category: "creator", match: /amazon\.com/i, urlPrefix: "https://amazon.com/shop/" },
  { key: "patreon", label: "Patreon", emoji: "🎨", category: "creator", match: /patreon\.com/i, urlPrefix: "https://patreon.com/" },
  { key: "kofi", label: "Ko-fi", emoji: "☕", category: "creator", match: /ko-fi\.com/i, urlPrefix: "https://ko-fi.com/" },
  { key: "buymeacoffee", label: "Buy Me a Coffee", emoji: "☕", category: "creator", match: /buymeacoffee\.com|bmc\.link/i, urlPrefix: "https://buymeacoffee.com/" },
  { key: "substack", label: "Substack", emoji: "📰", category: "creator", match: /substack\.com/i, urlPrefix: "https://substack.com/" },
  { key: "spotify", label: "Spotify", emoji: "🎧", category: "music", match: /spotify\.com|spoti\.fi/i, urlPrefix: "https://spotify.com/" },
  { key: "applemusic", label: "Apple Music", emoji: "🍎", category: "music", match: /music\.apple\.com/i, urlPrefix: "https://music.apple.com/" },
  { key: "soundcloud", label: "SoundCloud", emoji: "☁️", category: "music", match: /soundcloud\.com/i, urlPrefix: "https://soundcloud.com/" },
  { key: "bandcamp", label: "Bandcamp", emoji: "🎵", category: "music", match: /bandcamp\.com/i, urlPrefix: "https://bandcamp.com/" },
  { key: "podcasts", label: "Podcasts", emoji: "🎙️", category: "content", match: /podcasts\.apple\.com/i, urlPrefix: "https://podcasts.apple.com/" },

  // ---- Beauty / Hair / Nails / Booking ----
  { key: "booksy", label: "Booksy", emoji: "📅", category: "beauty", match: /booksy\.com/i, urlPrefix: "https://booksy.com/" },
  { key: "styleseat", label: "StyleSeat", emoji: "💅", category: "beauty", match: /styleseat\.com/i, urlPrefix: "https://styleseat.com/" },
  { key: "vagaro", label: "Vagaro", emoji: "💇", category: "beauty", match: /vagaro\.com/i, urlPrefix: "https://vagaro.com/" },
  { key: "glossgenius", label: "GlossGenius", emoji: "💄", category: "beauty", match: /glossgenius\.com/i, urlPrefix: "https://glossgenius.com/" },
  { key: "fresha", label: "Fresha", emoji: "🌿", category: "beauty", match: /fresha\.com/i, urlPrefix: "https://fresha.com/" },
  { key: "squareappts", label: "Square Appointments", emoji: "🗓️", category: "beauty", match: /square\.site|squareup\.com/i, urlPrefix: "https://square.site/" },
  { key: "acuity", label: "Acuity Scheduling", emoji: "🗓️", category: "beauty", match: /acuityscheduling\.com|as\.me/i, urlPrefix: "https://as.me/" },
  { key: "calendly", label: "Calendly", emoji: "📆", category: "beauty", match: /calendly\.com/i, urlPrefix: "https://calendly.com/" },

  // ---- Shopping / Business ----
  { key: "shopify", label: "Shopify Store", emoji: "🛍️", category: "beauty", match: /myshopify\.com|shopify\.com/i },
  { key: "etsy", label: "Etsy", emoji: "🧶", category: "beauty", match: /etsy\.com/i, urlPrefix: "https://etsy.com/" },
  { key: "ebay", label: "eBay", emoji: "🏷️", category: "beauty", match: /ebay\.com/i, urlPrefix: "https://ebay.com/" },
  { key: "poshmark", label: "Poshmark", emoji: "👗", category: "beauty", match: /poshmark\.com/i, urlPrefix: "https://poshmark.com/" },
  { key: "depop", label: "Depop", emoji: "👕", category: "beauty", match: /depop\.com/i, urlPrefix: "https://depop.com/" },
  { key: "mercari", label: "Mercari", emoji: "📦", category: "beauty", match: /mercari\.com/i, urlPrefix: "https://mercari.com/" },
  { key: "tiktokshop", label: "TikTok Shop", emoji: "🛒", category: "beauty", match: /shop\.tiktok\.com/i },
  { key: "fashionnova", label: "Fashion Nova", emoji: "🔥", category: "beauty", match: /fashionnova\.com/i },
  { key: "shein", label: "SHEIN", emoji: "🛍️", category: "beauty", match: /shein\.com/i },
  { key: "temu", label: "Temu", emoji: "🛍️", category: "beauty", match: /temu\.com/i },

  // ---- Money / Tips / Payments ----
  { key: "cashapp", label: "Cash App", emoji: "$", category: "money", match: /cash\.app|cashapp\.com/i, urlPrefix: "https://cash.app/" },
  { key: "venmo", label: "Venmo", emoji: "💸", category: "money", match: /venmo\.com/i, urlPrefix: "https://venmo.com/" },
  { key: "paypal", label: "PayPal", emoji: "🅿", category: "money", match: /paypal\.com|paypal\.me/i, urlPrefix: "https://paypal.me/" },
  { key: "zelle", label: "Zelle", emoji: "🏦", category: "money", match: /zelle\.com|enroll\.zellepay/i },
  { key: "stripe", label: "Stripe Payment Link", emoji: "💳", category: "money", match: /stripe\.com|buy\.stripe\.com/i },
  { key: "squarepay", label: "Square Payment Link", emoji: "💳", category: "money", match: /squareup\.com\/pay/i },
  { key: "tipme", label: "Tip Me", emoji: "💛", category: "money" },
  { key: "donate", label: "Donation Link", emoji: "🤲", category: "money" },

  // ---- Professional ----
  { key: "portfolio", label: "Portfolio", emoji: "🖼️", category: "professional" },
  { key: "resume", label: "Resume", emoji: "📄", category: "professional" },
  { key: "mediakit", label: "Media Kit", emoji: "📋", category: "professional" },
  { key: "ratecard", label: "Rate Card", emoji: "💲", category: "professional" },
  { key: "collab", label: "Booking / Collab Request", emoji: "🤝", category: "professional" },
  { key: "brandform", label: "Brand Partnership Form", emoji: "🏷️", category: "professional" },
  { key: "googlereviews", label: "Google Reviews", emoji: "⭐", category: "professional", match: /google\.com\/maps|search\.google\.com\/local/i },
  { key: "yelp", label: "Yelp", emoji: "⭐", category: "professional", match: /yelp\.com/i, urlPrefix: "https://yelp.com/" },
  { key: "gbp", label: "Google Business Profile", emoji: "📍", category: "professional", match: /google\.com\/business|business\.google/i },

  // ---- Content ----
  { key: "gallery", label: "Photo Gallery", emoji: "📷", category: "content" },
  { key: "videos", label: "Video Gallery", emoji: "🎬", category: "content" },
  { key: "reels", label: "Baddie Reels", emoji: "🎞️", category: "content" },
  { key: "blog", label: "Blog", emoji: "✍️", category: "content" },
  { key: "latest", label: "Latest Content", emoji: "✨", category: "content" },

  // ---- Custom website ----
  { key: "website", label: "Personal Website", emoji: "🌐", category: "profile" },
];

// Baddie exclusive quick-buttons — preset labels the customer drops in and fills with a URL
export const BADDIE_EXCLUSIVES = [
  { label: "💖 About Me", category: "profile" },
  { label: "📸 My Socials", category: "social" },
  { label: "💄 Beauty", category: "beauty" },
  { label: "🛍️ Shop My Look", category: "beauty" },
  { label: "💅 Book Me", category: "beauty" },
  { label: "💰 Tip Me", category: "money" },
  { label: "🎁 My Wishlist", category: "money" },
  { label: "🎵 My Playlist", category: "music" },
  { label: "📷 My Gallery", category: "content" },
  { label: "🎬 Latest Videos", category: "content" },
  { label: "💼 Work With Me", category: "professional" },
  { label: "💌 Contact Me", category: "contact" },
  { label: "⭐ My Reviews", category: "professional" },
  { label: "🔥 My Favorites", category: "content" },
  { label: "📍 My Business", category: "professional" },
  { label: "🎟️ My Events", category: "professional" },
  { label: "🔗 All My Links", category: "profile" },
];

export const CATEGORY_LABELS = {
  profile: "Profile",
  social: "Social",
  contact: "Contact Me",
  creator: "Creator",
  beauty: "Beauty & Shopping",
  money: "Money & Tips",
  music: "Music & Audio",
  content: "Content",
  professional: "Professional",
};

export const CATEGORY_ORDER = ["profile", "social", "contact", "creator", "beauty", "money", "music", "content", "professional"];

// Detect a service from a URL. Returns the catalog entry or null.
export function detectService(url) {
  if (!url) return null;
  const u = url.trim();
  for (const s of SERVICE_CATALOG) {
    if (s.match && s.match.test(u)) return s;
  }
  return null;
}

// All services grouped by category (for the picker)
export function servicesByCategory() {
  const map = {};
  for (const s of SERVICE_CATALOG) {
    (map[s.category] = map[s.category] || []).push(s);
  }
  return map;
}

export function findService(key) {
  return SERVICE_CATALOG.find((s) => s.key === key);
}