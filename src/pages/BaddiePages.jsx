import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Film, LayoutPanelTop, Link2, Loader2, LogIn, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { useShowcaseFeed } from "@/components/showcase/useShowcaseFeed";
import MyBaddiePageCard from "@/components/baddiepage/MyBaddiePageCard";
import PublicBaddiePageCard from "@/components/baddiepage/PublicBaddiePageCard";

// BaddiePages hub: the front door to one integrated identity. The signed-in
// member sees her own BaddiePage (same BaddieProfile as her link-in-bio), and
// visitors can discover members who opted into discovery. No demo profiles,
// no invented content, and no parallel account.
const pieces = [
  { icon: Link2, title: "Link in Bio", text: "The compact version of you — your links, ready to drop in any bio." },
  { icon: LayoutPanelTop, title: "BaddiePage", text: "The expanded version — cover photo, about you, photos, videos and every link." },
  { icon: Film, title: "BaddieVibes", text: "Your approved videos on the same account, plus the global feed." },
];

export default function BaddiePages() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const { items, status, error, data, hasMore, loadMore, loadingMore, retry } = useShowcaseFeed({ scope: "featured", limit: 12 });

  useSeoMeta({
    title: "BaddiePages | Your link in bio, BaddiePage and BaddieVibes in one",
    description: "One BaddieLink account powers your link in bio, your expanded BaddiePage and BaddieVibes. Discover BaddiePages from creators on BaddieLink.",
    path: "/baddiepages",
  });

  useEffect(() => {
    if (!user) { setProfile(null); return; }
    let active = true;
    setProfileLoading(true);
    base44.entities.BaddieProfile.filter({ created_by_id: user.id }, { sort: "-updated_date", limit: 1 })
      .then((page) => { if (active) setProfile(page?.items?.[0] || null); })
      .catch(() => { if (active) setProfile(null); })
      .finally(() => { if (active) setProfileLoading(false); });
    return () => { active = false; };
  }, [user]);

  return (
    <div className="min-h-screen bg-bl-ink text-bl-ivory">
      <header className="border-b border-bl-ivory/12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link to="/baddiepages" className="text-2xl font-extrabold tracking-tight">
            baddie<span className="text-bl-pink">pages</span>
          </Link>
          <nav aria-label="BaddiePages" className="flex flex-wrap items-center gap-2">
            <Link to="/vibes" className="inline-flex min-h-11 items-center px-2 text-sm text-bl-ivory/75">BaddieVibes</Link>
            <Link to={user ? "/dashboard" : "/login"} className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm text-bl-ivory/75">
              <LogIn className="h-4 w-4" /> {user ? "My account" : "Log in"}
            </Link>
            <Link to={user ? "/dashboard" : "/register"} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-bl-pink px-4 text-sm font-bold text-bl-ink">
              {user ? "My dashboard" : "Create my page"} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-bl-pink">
              <span className="h-1.5 w-1.5 rounded-full bg-bl-pink" /> One profile. Every side of you.
            </p>
            <h1 className="mt-4 text-[clamp(38px,7vw,64px)] font-extrabold leading-[0.98] tracking-tight">
              Your link in bio,<br />your BaddiePage,<br /><span className="text-bl-pink">your Vibes.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-bl-ivory/65">
              One BaddieLink account connects all three. Update your name, photo, bio or links once and it changes everywhere — no second signup, no duplicate profile.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={user ? "/dashboard" : "/register"} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-bl-pink px-6 text-sm font-bold text-bl-ink">
                {user ? "Edit my page" : "Create my free page"} <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a href="#pages" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-bl-ivory/25 px-6 text-sm font-semibold">
                <Sparkles className="h-4 w-4" /> Discover BaddiePages
              </a>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {pieces.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-2xl border border-bl-ivory/10 bg-bl-panel p-4">
                  <Icon className="h-5 w-5 text-bl-pink" aria-hidden="true" />
                  <p className="mt-2 text-sm font-bold">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-bl-ivory/55">{text}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            {profileLoading ? (
              <div className="rounded-3xl border border-bl-ivory/12 bg-bl-panel p-6 text-sm text-bl-ivory/55">
                <Loader2 className="mb-2 h-5 w-5 animate-spin text-bl-pink" /> Loading your page…
              </div>
            ) : user ? (
              <MyBaddiePageCard profile={profile} />
            ) : (
              <section className="rounded-3xl border border-bl-ivory/12 bg-bl-panel p-6">
                <h2 className="text-xl font-bold">Already on BaddieLink?</h2>
                <p className="mt-2 text-sm leading-relaxed text-bl-ivory/65">
                  Use the same account. Your existing profile becomes your BaddiePage — your username and links stay exactly as they are.
                </p>
                <Link to="/login" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-bl-pink px-5 text-sm font-bold text-bl-ink">
                  Log in to my page <ArrowUpRight className="h-4 w-4" />
                </Link>
              </section>
            )}
          </div>
        </section>

        <section id="pages" className="mt-14 scroll-mt-6" aria-labelledby="discover-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="discover-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">Discover BaddiePages</h2>
              <p className="mt-1 text-sm text-bl-ivory/55">Members who chose to be discoverable on BaddieLink.</p>
            </div>
          </div>

          {status === "loading" && (
            <p className="mt-6 flex items-center gap-2 text-sm text-bl-ivory/55">
              <Loader2 className="h-4 w-4 animate-spin text-bl-pink" /> Loading pages…
            </p>
          )}

          {status === "error" && (
            <div className="mt-6 rounded-2xl border border-bl-ivory/12 bg-bl-panel p-5 text-sm text-bl-ivory/70">
              <p>{error}</p>
              <button type="button" onClick={retry} className="mt-3 inline-flex min-h-10 items-center rounded-full border border-bl-ivory/20 px-4 text-xs font-semibold">
                Try again
              </button>
            </div>
          )}

          {status === "ready" && items.length === 0 && (
            <div className="mt-6 rounded-2xl border border-bl-ivory/12 bg-bl-panel p-6">
              <p className="text-sm leading-relaxed text-bl-ivory/65">{data?.note || "No BaddiePages are listed yet."}</p>
              <Link to={user ? "/dashboard" : "/register"} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-bl-pink px-5 text-sm font-bold text-bl-ink">
                {user ? "Open my page" : "Create my page"} <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {status === "ready" && items.length > 0 && (
            <>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {items.map((card) => (
                  <li key={card.id} className="min-w-0"><PublicBaddiePageCard card={card} /></li>
                ))}
              </ul>
              {hasMore && (
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-bl-ivory/25 px-5 text-sm font-semibold disabled:opacity-60"
                >
                  {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Load more pages
                </button>
              )}
            </>
          )}
        </section>
      </main>

      <footer className="mt-12 border-t border-bl-ivory/12">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-bl-ivory/50 sm:px-8">
          <span>BaddiePages — powered by BaddieLink</span>
          <nav aria-label="Support and legal" className="flex flex-wrap gap-4">
            <Link to="/help" className="inline-flex min-h-9 items-center">Help</Link>
            <Link to="/privacy-policy" className="inline-flex min-h-9 items-center">Privacy</Link>
            <Link to="/terms-of-use" className="inline-flex min-h-9 items-center">Terms</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}