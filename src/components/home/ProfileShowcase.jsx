import React, { useState } from "react";
import { SHOWCASE_TABS } from "@/components/home/profileShowcaseData";
import ProfileShowcaseVisual from "@/components/home/ProfileShowcaseVisual";

export default function ProfileShowcase() {
  const [active, setActive] = useState("links");
  const tab = SHOWCASE_TABS.find((t) => t.key === active);
  return (
    <section id="profile" className="border-t border-bl-ivory/10 px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-bl-pink">Your profile</p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">Everything you do, on one page.</h2>
          <div className="mt-10 border-b border-bl-ivory/10">
            {SHOWCASE_TABS.map((t, i) => {
              const on = t.key === active;
              return (
                <button key={t.key} type="button" aria-pressed={on} aria-controls="bl-showcase-visual" onClick={() => setActive(t.key)}
                  className={`group block w-full border-t border-bl-ivory/10 py-5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-bl-pink ${on ? "" : "hover:bg-bl-ivory/[0.03]"}`}>
                  <span className="flex items-baseline gap-4 px-1">
                    <span className={`text-xs font-bold tabular-nums ${on ? "text-bl-pink" : "text-bl-ivory/45"}`}>0{i + 1}</span>
                    <span className={`text-xl font-bold tracking-tight ${on ? "text-bl-ivory" : "text-bl-ivory/60 group-hover:text-bl-ivory/85"}`}>{t.title}</span>
                  </span>
                  {on && (
                    <span className="mt-3 block pl-9 pr-2">
                      <span className="block text-[15px] leading-relaxed text-bl-ivory/75">{t.body}</span>
                      <span className="mt-3 inline-block rounded-full border border-bl-ivory/15 px-3 py-1 text-xs font-medium text-bl-ivory/70">{t.meta}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div id="bl-showcase-visual" className="lg:col-span-7"><ProfileShowcaseVisual tab={tab} /></div>
      </div>
    </section>
  );
}