import React from "react";
import { Link } from "react-router-dom";
import { Nfc } from "lucide-react";

// Secondary phone-tap offer. Fulfillment checks are not complete, so it is
// labeled coming soon and ordering stays disabled. Cards/keychains are a
// separate optional purchase, and the prepaid included-card benefit stays at /order.
export default function HomeTapOffer() {
  return (
    <section id="tap-offer" className="px-5 pb-20 sm:px-8 lg:pb-28">
      <div className="mx-auto max-w-[1280px] lg:px-8">
        <div className="flex flex-col gap-6 rounded-[28px] border border-bl-ivory/10 bg-bl-panel p-6 sm:p-8 lg:flex-row lg:items-center lg:gap-10 lg:p-10">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-bl-ivory/15 text-bl-pink"><Nfc className="h-6 w-6" aria-hidden="true" /></span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold tracking-tight">Free NFC phone sticker</h2>
              <span className="rounded-full bg-bl-ivory/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-bl-ivory/70">Coming soon</span>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-bl-ivory/68">Choose a free generic sticker that opens your BaddieLink with a tap, for $1.50 postage and handling when it launches. Tap support depends on the phone.</p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button type="button" disabled className="min-h-[44px] cursor-not-allowed rounded-full bg-bl-ivory/10 px-5 text-sm font-semibold text-bl-ivory/60">Ordering opens soon</button>
            <Link to="/tap" className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-bl-ivory/25 px-5 text-sm font-semibold transition-colors hover:border-bl-ivory/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink">Cards &amp; keychains</Link>
          </div>
        </div>
        <p className="mt-4 px-2 text-xs text-bl-ivory/60">Have a qualifying prepaid plan? <Link to="/order" className="font-semibold text-bl-ivory underline decoration-bl-pink underline-offset-4">See included card options</Link></p>
      </div>
    </section>
  );
}