import React from "react";
import { Link } from "react-router-dom";

export default function LegalPage({ eyebrow, title, intro, sections }) {
  return (
    <div className="bt-landing min-h-screen px-5 py-10 sm:px-8 sm:py-16">
      <main className="mx-auto max-w-3xl">
        <Link to="/" className="inline-flex items-center text-xs font-bold uppercase tracking-[0.18em] text-[#c990a6] transition hover:text-white">← Back to BaddieLink</Link>
        <p className="mt-12 text-xs font-extrabold uppercase tracking-[0.22em] text-[#c990a6]">{eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#f7f5f3] sm:text-6xl">{title}</h1>
        <p className="mt-5 border-b border-white/10 pb-8 text-sm leading-7 text-[#b9b5b8] sm:text-base">{intro}</p>
        <div className="space-y-9 py-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-serif text-2xl font-semibold text-[#f7f5f3]">{section.title}</h2>
              <div className="mt-3 space-y-3 text-sm leading-7 text-[#b9b5b8] sm:text-base">
                {section.copy.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
        </div>
        <p className="border-t border-white/10 py-7 text-xs leading-5 text-[#8f8b8e]">This template is provided for general information and should be reviewed by a qualified attorney before use.</p>
      </main>
    </div>
  );
}