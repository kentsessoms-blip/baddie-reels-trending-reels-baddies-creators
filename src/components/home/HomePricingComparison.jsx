import React from "react";
import { Link } from "react-router-dom";
import { Check, Clock } from "lucide-react";

// Compact, truthful comparison. Free is permanent with no AI. Premium is $10/mo.
// Personal AI and voice are not live, so they are listed as coming soon.
const FREE = [["5 active social links (extras stay saved)"], ["Profile photo, bio and themes"], ["QR code"], ["Analytics"]];
const PREMIUM = [["Unlimited active links"], ["Neon and Luxury theme presets"], ["Personal AI assistant", true], ["Voice", true]];
const TRIAL = "14-day Premium trial: no card, no automatic charges and no subscription created. You keep your Free profile when it ends.";

function Plan({ name, note, price, items, cta, featured, fine }) {
  return (
    <div className={`flex flex-col rounded-[28px] border p-7 sm:p-9 ${featured ? "border-bl-pink/50 bg-gradient-to-b from-bl-pink/10 to-bl-panel" : "border-bl-ivory/10 bg-bl-panel"}`}>
      <div className="flex items-baseline justify-between gap-3"><h3 className="text-lg font-bold">{name}</h3><p className="text-sm text-bl-ivory/60">{note}</p></div>
      <p className="mt-4 text-5xl font-extrabold tracking-tight">{price}<span className="ml-1 text-base font-medium text-bl-ivory/55">/month</span></p>
      <ul className="mt-6 flex-1 space-y-3">
        {items.map(([text, soon]) => (
          <li key={text} className={`flex items-start gap-3 text-sm ${soon ? "text-bl-ivory/60" : "text-bl-ivory/85"}`}>
            {soon ? <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <Check className="mt-0.5 h-4 w-4 shrink-0 text-bl-pink" aria-hidden="true" />}
            {text}{soon && <span className="text-xs font-semibold uppercase tracking-wide">· Coming soon</span>}
          </li>
        ))}
      </ul>
      <Link to="/register" className={`mt-8 flex min-h-[48px] items-center justify-center rounded-full text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink focus-visible:ring-offset-2 focus-visible:ring-offset-bl-ink ${featured ? "bg-bl-pink text-bl-ink hover:bg-bl-ivory" : "border border-bl-ivory/25 hover:border-bl-ivory/60"}`}>{cta}</Link>
      {fine && <p className="mt-3 text-xs leading-relaxed text-bl-ivory/60">{fine}</p>}
    </div>
  );
}

export default function HomePricingComparison() {
  return (
    <section id="pricing" className="border-t border-bl-ivory/10 px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1280px] lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-bl-pink">Pricing</p>
            <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">Free forever.<br />Premium when you're ready.</h2>
          </div>
          <Link to="/pricing" className="self-start text-sm font-semibold underline decoration-bl-pink underline-offset-4 hover:text-bl-pink lg:self-end">Compare all plans</Link>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <Plan name="Free" note="Permanent" price="$0" items={FREE} cta="Start Free" />
          <Plan name="Premium" note="Optional" price="$10" items={PREMIUM} cta="Try Premium free" featured fine={TRIAL} />
        </div>
      </div>
    </section>
  );
}