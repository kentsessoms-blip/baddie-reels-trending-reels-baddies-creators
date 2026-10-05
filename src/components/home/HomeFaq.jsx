import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  { q: "What is a BaddieLink?", a: "A BaddieLink is your one smart link. It holds your socials, contact, store, booking, and payment links in one profile. Visitors tap or scan and see everything you do." },
  { q: "Is Free really free?", a: "Yes. Free is permanent. You get 5 active social links, a custom profile, a QR code, and basic analytics. No credit card needed, ever." },
  { q: "What does Premium include?", a: "Premium is $10/month. You get unlimited active links, a personal AI text assistant (Jasmine), custom themes, detailed analytics, and priority support. Voice is coming soon." },
  { q: "Do I need an NFC card?", a: "No. Your BaddieLink works as a link and QR code. NFC cards, stickers, and keychains are optional hardware that make sharing faster in person." },
  { q: "What is Jasmine?", a: "Jasmine is your personal AI assistant. With Premium, she answers visitor questions from what you approve and routes them to your links. She's an AI, not a person." },
  { q: "Is my profile private?", a: "Your profile starts public so people can find you. You can change visibility anytime in your dashboard settings. Your data is never sold." },
];

export default function HomeFaq() {
  const [open, setOpen] = useState(null);
  return (
    <section className="px-6 py-20 bg-[#08080a] border-t border-white/8" id="faq">
      <div className="mx-auto max-w-2xl">
        <p className="text-center text-xs font-bold uppercase tracking-[.22em] text-[#c990a6]">FAQ</p>
        <h2 className="mt-3 text-center font-heading text-3xl font-bold text-white sm:text-4xl">Questions, answered</h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((item, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
                aria-expanded={open === i}
              >
                <span className="text-sm font-semibold text-white">{item.q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-white/50 transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
              {open === i && <p className="px-5 pb-4 text-sm leading-relaxed text-white/60">{item.a}</p>}
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-white/50">
          Still have questions? <a href="/help" className="font-semibold text-fuchsia-300 hover:underline">Get support</a>
        </p>
      </div>
    </section>
  );
}