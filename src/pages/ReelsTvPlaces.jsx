import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Globe2, Loader2, MapPin, Search } from "lucide-react";
import { useSeoMeta } from "@/hooks/useSeoMeta";
import { reelCall } from "@/lib/reels";
import ReelsTvNav from "@/components/reelstv/ReelsTvNav";
import ReelsTvCreatorCard from "@/components/reelstv/ReelsTvCreatorCard";
import ReelsTvBottomNav from "@/components/reelstv/ReelsTvBottomNav";
import "@/components/reelstv/reelstv.css";

// Baddies Worldwide. Only places that actually hold creators are listed, so no
// thin or empty location page is ever published. A place with nobody in it is
// simply not on this list.
export default function ReelsTvPlaces() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  useSeoMeta({
    title: "Baddies Worldwide | BaddieReels.tv",
    description:
      "Find BaddieReels creators by country, state and city. Only places with real creators are listed.",
    siteName: "BaddieReels.tv",
    path: "/reels-tv/places",
  });

  const home = useQuery({
    queryKey: ["reels-tv-home", "guest"],
    queryFn: () => reelCall("getReelsHome", {}),
    staleTime: 60000,
    retry: false,
  });

  const places = home.data?.places || [];
  const term = query.trim().toLowerCase();

  const visible = useMemo(
    () =>
      places
        .map((place) => ({
          ...place,
          cities: place.cities.filter(
            (city) => !term || city.city.toLowerCase().includes(term) || place.country.toLowerCase().includes(term)
          ),
        }))
        .filter((place) => !term || place.country.toLowerCase().includes(term) || place.cities.length > 0),
    [places, term]
  );

  const shown = selected
    ? selected.city
      ? places.find((place) => place.country_code === selected.country_code)?.cities.find((city) => city.city === selected.city)
      : places.find((place) => place.country_code === selected.country_code)
    : null;

  return (
    <div className="rtv">
      <ReelsTvNav />
      <main className="rtv-wrap rtv-page">
        <h1>Baddies Worldwide</h1>
        <p className="rtv-page-lead">
          Creators are listed by the place they chose to share on their profile. A place appears here only when
          real creators are there — we don't publish empty location pages.
        </p>

        <label className="rtv-searchbar" style={{ marginTop: 18, marginBottom: 0 }}>
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a country, state or city"
          />
        </label>

        {home.isPending && (
          <div className="rtv-empty" style={{ marginTop: 16 }} role="status">
            <p className="rtv-empty-title"><Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading places</p>
          </div>
        )}

        {home.isError && (
          <div className="rtv-empty" style={{ marginTop: 16 }}>
            <p className="rtv-empty-title"><Globe2 size={14} aria-hidden="true" /> Places couldn't load</p>
            <button type="button" className="rtv-empty-cta" onClick={() => home.refetch()}>Try again</button>
          </div>
        )}

        {home.data && !places.length && (
          <div className="rtv-empty" style={{ marginTop: 16 }}>
            <p className="rtv-empty-title"><MapPin size={14} aria-hidden="true" /> No creator locations yet</p>
            <p className="rtv-empty-body">
              Creators appear here once they publish a reel and choose to show their city or country on their
              profile. Nothing is listed before that.
            </p>
            <Link to="/reels" className="rtv-empty-cta">Watch reels instead</Link>
          </div>
        )}

        {places.length > 0 && (
          <div className="rtv-places">
            {visible.length === 0 && (
              <div className="rtv-empty">
                <p className="rtv-empty-title"><Search size={14} aria-hidden="true" /> No match for “{query.trim()}”</p>
                <p className="rtv-empty-body">Try a country or city name.</p>
              </div>
            )}
            {visible.map((place) => (
              <section key={place.country_code} className="rtv-place">
                <div className="rtv-place-head">
                  <p className="rtv-place-name">{place.country}</p>
                  <p className="rtv-place-count">{place.count} {place.count === 1 ? "creator" : "creators"}</p>
                </div>
                <div className="rtv-place-cities">
                  <button
                    type="button"
                    onClick={() => setSelected(selected?.country_code === place.country_code && !selected.city ? null : { country_code: place.country_code, city: null })}
                    className={
                      selected?.country_code === place.country_code && !selected?.city
                        ? "rtv-place-city rtv-on"
                        : "rtv-place-city"
                    }
                  >
                    All of {place.country}
                  </button>
                  {place.cities.map((city) => (
                    <button
                      key={city.city}
                      type="button"
                      onClick={() => setSelected({ country_code: place.country_code, city: city.city })}
                      className={
                        selected?.country_code === place.country_code && selected?.city === city.city
                          ? "rtv-place-city rtv-on"
                          : "rtv-place-city"
                      }
                    >
                      {city.city} <span style={{ opacity: 0.6 }}>{city.count}</span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {shown && (
          <section className="rtv-section">
            <div className="rtv-section-head">
              <div>
                <h2 className="rtv-section-title">
                  <MapPin size={16} aria-hidden="true" />
                  {selected.city ? `${selected.city}, ${places.find((p) => p.country_code === selected.country_code)?.country}` : shown.country}
                </h2>
                <p className="rtv-section-sub">{shown.creators.length} {shown.creators.length === 1 ? "creator" : "creators"}</p>
              </div>
            </div>
            <div className="rtv-grid-creators">
              {shown.creators.map((creator) => (
                <ReelsTvCreatorCard key={creator.profile_id} creator={creator} />
              ))}
            </div>
          </section>
        )}
      </main>
      <ReelsTvBottomNav active="explore" />
    </div>
  );
}