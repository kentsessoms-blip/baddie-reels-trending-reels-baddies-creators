import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clapperboard, Lock, Loader2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { shortsCall } from "@/lib/shorts";

// Baddie Reels section on a creator profile.
// It only ever renders Shorts the viewer is actually authorized to see — the
// backend applies the same published / cleared / block filters as the feed, and
// a restricted viewer gets an honest state instead of content or fake numbers.
// Nothing here is simulated: no placeholder videos, no invented counts.
export default function ProfileShortsSection({ profile, dark = true, theme }) {
  const [state, setState] = useState("loading");
  const [items, setItems] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!profile?.created_by_id) {
        setState("coming_soon");
        return;
      }
      try {
        const data = await shortsCall("getShortsFeed", { creator_user_id: profile.created_by_id, limit: 12 });
        if (cancelled) return;
        if (data?.restricted) {
          setState(data.reason === "not_signed_in" ? "sign_in" : "coming_soon");
          return;
        }
        setItems(data?.items || []);
        setState(data?.items?.length ? "items" : "empty");
      } catch {
        if (!cancelled) setState("coming_soon");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile?.created_by_id]);

  const panel = `rounded-2xl border px-4 py-4 ${dark ? "border-white/10 bg-white/[0.05]" : "border-black/[0.06] bg-white shadow-sm"}`;
  const label = `mb-3 text-[11px] uppercase tracking-[0.18em] font-semibold ${dark ? "text-white/40" : "text-neutral-400"}`;
  const body = dark ? "text-white/60" : "text-neutral-600";

  // The profile's video slot now belongs to the Baddie Reels strip, so this one
  // only appears when there are Baddie Reels to show (or a sign-in is needed).
  // No teaser, and never a section header with nothing under it.
  if (state === "coming_soon" || state === "empty") return null;

  return (
    <section className="mt-9" aria-label="Baddie Reels">
      <p className={label}>Baddie Reels</p>

      {state === "loading" && (
        <div className={`${panel} flex justify-center`}>
          <Loader2 className={`h-4 w-4 animate-spin ${dark ? "text-white/40" : "text-neutral-400"}`} />
        </div>
      )}

      {state === "items" && (
        <ul className="grid grid-cols-3 gap-2 max-[1023px]:grid-cols-2">
          {items.map((short) => (
            <li key={short.id}>
              <Link
                to={`/short/${short.short_code}`}
                className={`relative block aspect-[9/16] overflow-hidden rounded-xl border ${dark ? "border-white/10" : "border-black/[0.06]"} bg-black`}
              >
                {short.cover_url ? (
                  <Image src={short.cover_url} alt="" className="h-full w-full object-cover" fittingType="fill" />
                ) : (
                  <span className="grid h-full w-full place-items-center text-white/40">
                    <Clapperboard className="h-5 w-5" />
                  </span>
                )}
                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[9px] font-bold text-white/85">
                  {Math.round(short.duration || 0)}s
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {state === "sign_in" && (
        <div className={panel}>
          <p className={`flex items-center gap-1.5 text-xs font-bold ${dark ? "text-white/85" : "text-neutral-800"}`}>
            <Lock className="h-3.5 w-3.5" style={theme ? { color: theme } : undefined} /> Sign in to see Baddie Reels
          </p>
          <p className={`mt-1 text-[11px] leading-relaxed ${body}`}>
            Baddie Reels from this creator are visible to signed-in viewers.
          </p>
        </div>
      )}
    </section>
  );
}