import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Play, ArrowUpRight } from "lucide-react";

// Truthful status: Jasmine site help is live; a personal AI on member profiles
// and voice are not wired yet; Baddie Reels is live link-first.
const Status = ({ label, state, live }) => (
  <li className="flex items-center justify-between gap-4 border-t border-bl-ivory/10 py-3.5 text-sm">
    <span className="text-bl-ivory/85">{label}</span>
    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${live ? "bg-bl-pink/15 text-bl-pink" : "bg-bl-ivory/10 text-bl-ivory/70"}`}>{state}</span>
  </li>
);
const linkCls = "inline-flex min-h-[44px] items-center gap-2 text-sm font-bold underline decoration-bl-pink underline-offset-4 transition-colors hover:text-bl-pink focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink rounded";

export default function HomeAiShorts() {
  return (
    <section id="ai" className="border-t border-bl-ivory/10 px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1280px] lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-bl-pink">AI &amp; Baddie Reels</p>
        <h2 className="mt-4 max-w-2xl text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">What's live, and what's next.</h2>
        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          <article className="relative overflow-hidden rounded-[32px] border border-bl-ivory/10 bg-gradient-to-br from-bl-violet/15 via-bl-panel to-bl-panel p-8 sm:p-10 lg:col-span-7">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-bl-pink text-bl-ink"><Sparkles className="h-5 w-5" aria-hidden="true" /></span>
            <h3 className="mt-6 text-3xl font-bold tracking-tight">Meet Jasmine, BaddieLink's AI helper.</h3>
            <p className="mt-3 max-w-lg leading-relaxed text-bl-ivory/72">Ask about your profile, your bio, activating a card or your account. Jasmine is an AI, not a person.</p>
            <ul className="mt-8 border-b border-bl-ivory/10">
              <Status label="Jasmine help chat on this site" state="Available" live />
              <Status label="Your own AI assistant on your profile (Premium)" state="Coming soon" />
              <Status label="Voice" state="Coming soon" />
            </ul>
            <Link to="/jasmine" className={`mt-6 ${linkCls}`}>Meet Jasmine <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
          </article>
          <article id="vibes" className="flex flex-col rounded-[32px] border border-bl-ivory/10 bg-bl-panel p-8 sm:p-10 lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-bl-ivory/75">Baddie Reels</p>
              <span className="rounded-full bg-bl-pink/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-bl-pink">Live</span>
            </div>
            <div aria-hidden="true" className="mx-auto mt-8 grid aspect-[9/16] w-36 place-items-center rounded-[26px] border border-dashed border-bl-ivory/20 bg-gradient-to-b from-bl-violet/25 to-transparent">
              <Play className="h-8 w-8 text-bl-ivory/60" />
            </div>
            <h3 className="mt-8 text-2xl font-bold tracking-tight">Baddie Reels.</h3>
            <p className="mt-2 flex-1 leading-relaxed text-bl-ivory/72">Approved creator links only, opening on TikTok, Instagram or YouTube when you tap. No demo content and no invented view or follower counts — when no creator has posted yet, the feed says so. Adding your own vibes is a Premium feature.</p>
            <Link to="/vibes" className={`mt-6 self-start ${linkCls}`}>See Baddie Reels <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
          </article>
        </div>
      </div>
    </section>
  );
}