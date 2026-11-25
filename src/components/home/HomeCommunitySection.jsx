import React from "react";
import { Link } from "react-router-dom";
import CreatorShowcase from "@/components/showcase/CreatorShowcase";

// Honest community section. Only real members who are approved and have
// switched discovery on can appear here — demo profiles never do. With no
// approved members yet the rail states that plainly and offers the free
// profile, so nothing on this page imitates an active community.
export default function HomeCommunitySection() {
  return (
    <section id="community" className="border-t border-bl-ivory/10 px-5 py-20 sm:px-8 lg:py-28">
      <div className="mx-auto max-w-[1280px] lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-bl-pink">Community</p>
            <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">Approved members, nothing staged.</h2>
            <p className="mt-4 text-sm leading-relaxed text-bl-ivory/70 sm:text-base">
              Only real members who are approved and have switched discovery on appear here. The demo profiles above are examples — they are never shown as members and never counted.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-full bg-bl-pink px-8 text-sm font-bold text-bl-ink transition-colors hover:bg-bl-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink focus-visible:ring-offset-2 focus-visible:ring-offset-bl-ink"
          >
            Create Your Free Profile
          </Link>
        </div>
        <div className="mt-9">
          <CreatorShowcase
            query={{ scope: "featured" }}
            limit={10}
            ariaLabel="BaddieLink member community"
            note="No members have switched discovery on yet. Be one of the first."
          />
        </div>
      </div>
    </section>
  );
}