import React from "react";
import { Link } from "react-router-dom";
import { Check, Clock, Minus } from "lucide-react";

// Full 3-plan comparison matching the billing ladder: Free / Premium $10 / VIP $19.99.
// Voice is not live and remains listed as "Coming soon".
const TRIAL = "14-day Premium trial: no card, no automatic charges and no subscription created. You keep your Free profile when it ends.";

const FREE_ITEMS = [
  "Your profile at baddielink.me/username — free forever",
  "5 active social links (extras stay saved, swap anytime)",
  "Profile photo, bio and standard themes",
  "Personal QR code",
  "Basic analytics (profile views, link taps)",
  "Jasmine AI help chat on the site",
  "Browse the Baddie Reels feed and discover creators",
  "Report and safety tools",
];

const PREMIUM_ITEMS = [
  "Everything in Free",
  "Unlimited active links",
  "Premium themes (Neon + Luxury presets)",
  "Post your own Baddie Reels (up to 30 posts/month)",
  "Advanced analytics (profile, QR and tap insights)",
  ["Personal AI assistant on your profile (Jasmine)", true],
  ["Voice features", true],
  ["Free standard NFC card or tap sticker (optional, when ordering opens)", true],
  "Priority support",
];

const VIP_ITEMS = [
  "Everything in Premium",
  "Unlimited Baddie Reels posts (no monthly cap)",
  "VIP profile badge",
  "Early access to new features",
  "Highest-level support",
];

// Every feature as a row; values: true = check, false = dash, "soon" = coming soon label, string = text.
const ROWS = [
  { label: "Profile at baddielink.me/username", free: true, premium: true, vip: true },
  { label: "Active social links", free: "5", premium: "Unlimited", vip: "Unlimited" },
  { label: "Profile photo & bio", free: true, premium: true, vip: true },
  { label: "Themes", free: "Standard", premium: "Standard + Neon + Luxury", vip: "Standard + Neon + Luxury" },
  { label: "Personal QR code", free: true, premium: true, vip: true },
  { label: "Analytics", free: "Basic (views, taps)", premium: "Advanced (profile, QR, tap)", vip: "Advanced (profile, QR, tap)" },
  { label: "Jasmine AI help chat on site", free: true, premium: true, vip: true },
  { label: "Browse Baddie Reels feed", free: true, premium: true, vip: true },
  { label: "Post your own Baddie Reels", free: false, premium: "30 / month", vip: "Unlimited" },
  { label: "Personal AI assistant on profile", free: false, premium: "soon", vip: "soon" },
  { label: "Voice features", free: false, premium: "soon", vip: "soon" },
  { label: "Free NFC card or tap sticker (ordering not open)", free: false, premium: "soon", vip: "soon" },
  { label: "Report & safety tools", free: true, premium: true, vip: true },
  { label: "Support tier", free: "Community", premium: "Priority", vip: "Highest" },
  { label: "VIP profile badge", free: false, premium: false, vip: true },
  { label: "Early access to new features", free: false, premium: false, vip: true },
];

function PlanCard({ name, note, price, items, cta, ctaTo, featured }) {
  return (
    <div className={`relative flex flex-col rounded-[28px] border p-7 sm:p-8 ${featured ? "border-bl-pink/50 bg-gradient-to-b from-bl-pink/10 to-bl-panel" : "border-bl-ivory/10 bg-bl-panel"}`}>
      {featured && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-bl-pink px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-bl-ink">Most Popular</span>
      )}
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-bold">{name}</h3>
        <p className="text-sm text-bl-ivory/60">{note}</p>
      </div>
      <p className="mt-4 text-5xl font-extrabold tracking-tight">
        {price}<span className="ml-1 text-base font-medium text-bl-ivory/55">/month</span>
      </p>
      <ul className="mt-6 flex-1 space-y-3">
        {items.map((item, i) => {
          const text = Array.isArray(item) ? item[0] : item;
          const soon = Array.isArray(item) ? item[1] : false;
          return (
            <li key={i} className={`flex items-start gap-3 text-sm ${soon ? "text-bl-ivory/60" : "text-bl-ivory/85"}`}>
              {soon
                ? <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                : <Check className="mt-0.5 h-4 w-4 shrink-0 text-bl-pink" aria-hidden="true" />}
              <span>{text}{soon && <span className="ml-1 text-xs font-semibold uppercase tracking-wide">· Coming soon</span>}</span>
            </li>
          );
        })}
      </ul>
      <Link
        to={ctaTo}
        className={`mt-8 flex min-h-[48px] items-center justify-center rounded-full text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink focus-visible:ring-offset-2 focus-visible:ring-offset-bl-ink ${featured ? "bg-bl-pink text-bl-ink hover:bg-bl-ivory" : "border border-bl-ivory/25 hover:border-bl-ivory/60"}`}
      >
        {cta}
      </Link>
      {featured && <p className="mt-3 text-xs leading-relaxed text-bl-ivory/60">{TRIAL}</p>}
    </div>
  );
}

function Cell({ value }) {
  if (value === true) return <Check className="mx-auto h-4 w-4 text-bl-pink" aria-label="Included" />;
  if (value === false) return <Minus className="mx-auto h-4 w-4 text-bl-ivory/30" aria-label="Not included" />;
  if (value === "soon") return <span className="text-xs font-semibold uppercase tracking-wide text-bl-ivory/50">Coming soon</span>;
  return <span className="text-sm text-bl-ivory/80">{value}</span>;
}

export default function HomePricingComparison() {
  return (
    <section id="pricing" className="border-t border-bl-ivory/10 px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1280px] lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-bl-pink">Pricing</p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">Free forever.<br />Premium when you're ready.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-bl-ivory/60">Every plan includes your permanent BaddieLink profile. Upgrade for more links, themes, vibes posting and AI tools.</p>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3 md:items-start">
          <PlanCard name="Free" note="Permanent" price="$0" items={FREE_ITEMS} cta="Start Free" ctaTo="/register" />
          <PlanCard name="Premium" note="Optional" price="$10" items={PREMIUM_ITEMS} cta="Try Premium free" ctaTo="/register" featured />
          <PlanCard name="VIP" note="Optional" price="$19.99" items={VIP_ITEMS} cta="Go VIP" ctaTo="/dashboard" />
        </div>

        <div className="mt-16">
          <h3 className="text-center text-2xl font-bold tracking-tight">Compare all plans</h3>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-bl-ivory/15">
                  <th className="py-4 pr-4 text-left text-xs font-semibold uppercase tracking-wider text-bl-ivory/50">Feature</th>
                  <th className="px-3 py-4 text-center text-xs font-semibold uppercase tracking-wider text-bl-ivory/70">Free</th>
                  <th className="px-3 py-4 text-center text-xs font-semibold uppercase tracking-wider text-bl-pink">Premium</th>
                  <th className="px-3 py-4 text-center text-xs font-semibold uppercase tracking-wider text-bl-ivory/70">VIP</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row, i) => (
                  <tr key={i} className="border-b border-bl-ivory/[0.08]">
                    <td className="py-3.5 pr-4 text-left text-bl-ivory/85">{row.label}</td>
                    <td className="px-3 py-3.5 text-center"><Cell value={row.free} /></td>
                    <td className="px-3 py-3.5 text-center"><Cell value={row.premium} /></td>
                    <td className="px-3 py-3.5 text-center"><Cell value={row.vip} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}