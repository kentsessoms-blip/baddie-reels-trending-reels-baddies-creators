import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

const FAQS = [
  { q: "What is BaddieLink?", a: "Your link in bio: one profile for your socials, content, shop, booking, payment and contact links. Share it by link, QR code or an optional tap." },
  { q: "Is Free really free?", a: "Yes. Free is permanent: 5 active social links, your profile, a QR code and analytics. No card needed. Extra links stay saved and hidden until you upgrade." },
  { q: "What does Premium include?", a: "Premium is $10/month: unlimited active links and the Neon and Luxury theme presets. Your own personal AI assistant and voice are coming soon and are not live yet." },
  { q: "How does the 14-day trial work?", a: "No credit card, no automatic charges and no subscription created. When the 14 days end you keep your Free profile and upgrade only if you choose to. The trial is software only." },
  { q: "Do I need an NFC card?", a: "No. Your BaddieLink works as a link and a QR code. Cards, keychains and stickers are optional extras for sharing in person, and tap support depends on the phone." },
  { q: "Who is Jasmine?", a: "Jasmine is BaddieLink's AI help assistant for profile, card and account questions. She is an AI, not a person. For anything she can't handle, you can reach real support." },
  { q: "Is my profile private?", a: "New profiles start paused so you control when you go live. You can publish yours anytime from your dashboard, or keep it private. Unpublished and private profiles are kept out of search engines. You opt in to search indexing separately — it's off by default." },
];

export default function HomeFaq() {
  const [open, setOpen] = useState(null);
  return (
    <section id="faq" className="border-t border-bl-ivory/10 px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-bl-pink">FAQ</p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">Questions, answered.</h2>
          <p className="mt-5 text-sm text-bl-ivory/65">Still stuck? <Link to="/help" className="font-semibold text-bl-ivory underline decoration-bl-pink underline-offset-4">Get support</Link></p>
        </div>
        <div className="border-b border-bl-ivory/10 lg:col-span-8">
          {FAQS.map((item, i) => (
            <div key={item.q} className="border-t border-bl-ivory/10">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-controls={`bl-faq-${i}`}
                className="flex w-full items-center justify-between gap-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bl-pink">
                <span className="text-base font-semibold sm:text-lg">{item.q}</span>
                <Plus className={`h-5 w-5 shrink-0 text-bl-pink transition-transform motion-reduce:transition-none ${open === i ? "rotate-45" : ""}`} aria-hidden="true" />
              </button>
              {open === i && <p id={`bl-faq-${i}`} className="max-w-2xl pb-6 text-[15px] leading-relaxed text-bl-ivory/72">{item.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}