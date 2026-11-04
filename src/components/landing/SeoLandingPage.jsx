import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowRight, Check } from "lucide-react";
import HomeNav from "@/components/home/HomeNav";
import HomeFooter from "@/components/home/HomeFooter";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { LANDING_PAGES } from "@/data/landingPages";

// Shared layout for all SEO landing pages. Renders the BaddieLink nav, a
// keyword-focused hero, unique content sections, a FAQ, and a CTA — then
// the footer. Each page provides its own content via the pageKey prop.
export default function SeoLandingPage({ pageKey }) {
  const page = LANDING_PAGES[pageKey];
  useSeoMeta({
    title: page.title,
    description: page.description,
    path: page.path,
  });

  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="bl-home min-h-screen bg-bl-ink text-bl-ivory">
      <HomeNav />
      <main>
        {/* Hero */}
        <section className="border-b border-bl-ivory/10 px-5 py-16 sm:px-8 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-[1280px] lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-bl-pink">BaddieLink</p>
            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl lg:text-6xl">{page.h1}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-bl-ivory/72 sm:text-xl">{page.subtitle}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-bl-pink px-8 text-sm font-bold text-bl-ink transition-colors hover:bg-bl-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink-deep focus-visible:ring-offset-2 focus-visible:ring-offset-bl-ink">
                Create Your Free BaddieLink <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/pricing" className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-bl-ivory/25 px-8 text-sm font-bold transition-colors hover:border-bl-ivory/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink">
                Explore Premium
              </Link>
            </div>
            <p className="mt-4 text-sm text-bl-ivory/55">Free forever · No card needed · Live in 2 minutes</p>
          </div>
        </section>

        {/* Intro */}
        <section className="px-5 py-16 sm:px-8 lg:py-20">
          <div className="mx-auto max-w-[800px]">
            <p className="text-lg leading-relaxed text-bl-ivory/80 sm:text-xl">{page.intro}</p>
          </div>
        </section>

        {/* Content sections */}
        <section className="border-t border-bl-ivory/10 px-5 py-16 sm:px-8 lg:py-20">
          <div className="mx-auto max-w-[800px] space-y-12">
            {page.sections.map((section, i) => (
              <article key={i}>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{section.h2}</h2>
                <p className="mt-4 text-[15px] leading-relaxed text-bl-ivory/72 sm:text-base">{section.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQ */}
        {page.faq && (
          <section className="border-t border-bl-ivory/10 px-5 py-16 sm:px-8 lg:py-20">
            <div className="mx-auto max-w-[800px]">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Frequently asked questions</h2>
              <div className="mt-8 border-b border-bl-ivory/10">
                {page.faq.map((item, i) => (
                  <div key={i} className="border-t border-bl-ivory/10">
                    <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i} aria-controls={`bl-landing-faq-${i}`} className="flex w-full items-center justify-between gap-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bl-pink">
                      <span className="text-base font-semibold sm:text-lg">{item.q}</span>
                      <Plus className={`h-5 w-5 shrink-0 text-bl-pink transition-transform motion-reduce:transition-none ${openFaq === i ? "rotate-45" : ""}`} aria-hidden="true" />
                    </button>
                    {openFaq === i && <p id={`bl-landing-faq-${i}`} className="max-w-2xl pb-6 text-[15px] leading-relaxed text-bl-ivory/72">{item.a}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="border-t border-bl-ivory/10 px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto max-w-[800px] text-center">
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">Create your free BaddieLink.</h2>
            <p className="mt-4 text-lg text-bl-ivory/72">Your link. Your look. Your world. Free forever, no card needed.</p>
            <Link to="/register" className="mt-8 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-bl-pink px-8 text-sm font-bold text-bl-ink transition-colors hover:bg-bl-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink-deep focus-visible:ring-offset-2 focus-visible:ring-offset-bl-ink">
              Get Started Free <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-bl-ivory/60">
              <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-bl-pink" aria-hidden="true" />5 active links</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-bl-pink" aria-hidden="true" />QR code</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-bl-pink" aria-hidden="true" />Analytics</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-bl-pink" aria-hidden="true" />Custom themes</span>
            </div>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}