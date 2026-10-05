import React from "react";
import { Link } from "react-router-dom";
import { Nfc, AlertCircle } from "lucide-react";

// Forthcoming phone tap offer — Kent's direction: a free generic NFC phone
// sticker with $1.50 postage/handling. Supplier verification, mailing sample,
// programming and shipping checks remain unverified. No order/payment button
// is enabled. The separate approved prepaid hardware benefit (included card
// with qualifying plans) is preserved at /order — not replaced by this offer.
export default function HomeTapOffer() {
  return (
    <section className="px-6 py-20 bg-[#050505] border-t border-white/8" id="tap-offer">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/5 border border-white/10 text-[#c990a6]">
            <Nfc className="h-6 w-6" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-white/8 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white/50">Forthcoming</span>
          <h2 className="mt-3 text-2xl font-bold text-white">Free NFC phone sticker</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/55 max-w-md mx-auto">
            A generic NFC sticker that opens your BaddieLink when someone taps their phone to it. Proposed postage & handling: <strong className="text-white/75">$1.50</strong>.
          </p>
          <div className="mt-5 flex items-start justify-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-left">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300/80" />
            <p className="text-xs leading-relaxed text-amber-100/70">
              Supplier verification, mailing sample, chip programming, and shipping checks are still in progress. Ordering and payment are not available until these pass.
            </p>
          </div>
          <p className="mt-5 text-xs text-white/40">
            Already have a qualifying plan? <Link to="/order" className="font-semibold text-fuchsia-300 hover:underline">View included card options</Link>
          </p>
        </div>
      </div>
    </section>
  );
}