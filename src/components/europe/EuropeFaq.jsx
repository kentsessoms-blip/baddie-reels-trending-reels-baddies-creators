import React, { useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";

const FAQS = [
  {
    q: "How does digital sharing work across European phones?",
    a: "Your BaddieLink profile comes with a personalized high-resolution QR code and a clean vanity URL (e.g. baddielink.me/@yourname). Anyone scanning your code on an iPhone or Android immediately opens your curated universe with zero apps or downloads required."
  },
  {
    q: "Can I receive payouts in Euros (€) and British Pounds (£)?",
    a: "Yes! The European edition seamlessly connects to Stripe to support direct payouts in Euros, GBP, and CHF straight into your European bank account without foreign transaction penalties."
  },
  {
    q: "How quickly can I launch my Euro creator page?",
    a: "Instantly. Once you claim your handle, you can customize your theme, add booking links, connect your Instagram and TikTok, and share your live QR code within two minutes."
  },
  {
    q: "Can I update my links and photos in real time?",
    a: "Yes, 100%. Whenever you add new links, change booking rates, or update lookbooks in your dashboard, your public profile and QR code immediately display the refreshed content with zero downtime."
  },
  {
    q: "Is there an age-gate for nightlife, adult, or 18+ content?",
    a: "Yes. In compliance with European standards, you can mark specific links or your entire profile as 18+. Visitors are presented with an elegant self-attestation screen before restricted content is revealed."
  }
];

export default function EuropeFaq() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="py-24 bg-[#070406] border-t border-[#e5989b]/15">
      <div className="max-w-4xl mx-auto px-4 md:px-8">
        
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-widest font-semibold text-[#ffd7ba] flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#e5989b]" /> Questions & Answers
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#f7f5f3] mt-2">
            Frequently Asked <span className="italic text-[#e5989b]">Questions</span>
          </h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => {
            const isOpen = openIdx === i;
            return (
              <div
                key={i}
                className="rounded-2xl border border-[#e5989b]/20 bg-[#120910] overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : i)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-serif text-base sm:text-lg text-[#f7f5f3] hover:text-[#ffd7ba] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#e5989b] flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-[#bdaeb7] leading-relaxed border-t border-[#e5989b]/10 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}