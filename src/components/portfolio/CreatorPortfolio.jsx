import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import { Image } from "@/components/ui/image";
import useDominantColor from "@/components/portfolio/useDominantColor";
import PortfolioLightbox from "@/components/portfolio/PortfolioLightbox";
import { latestProjects, MAX_PROJECTS } from "@/lib/portfolio";

// Reusable creator portfolio template.
//
// One component renders the showcase everywhere it belongs: the profile page,
// the BaddiePage view and any future surface. It always shows the newest
// projects first in identical cards (same crop, same caption order), so a
// creator's work reads consistently no matter where it appears. Hovering a
// project washes the section in that photo's own colour; tapping opens it big.
export default function CreatorPortfolio({
  items = [],
  theme = "#ec4899",
  dark = true,
  isOwner = false,
  manageHref = "/dashboard",
  limit = MAX_PROJECTS,
  className = "mt-9",
}) {
  const projects = useMemo(() => latestProjects(items, limit), [items, limit]);
  const dominantColor = useDominantColor();
  const [wash, setWash] = useState(null);
  const [active, setActive] = useState(null);
  const [activeColor, setActiveColor] = useState(null);

  if (!projects.length && !isOwner) return null;

  const openProject = (item) => {
    setActive(item);
    dominantColor(item.image_url).then(setActiveColor);
  };

  const tone = dark
    ? { title: "text-white", card: "border-white/10 bg-white/[0.03] hover:border-white/25", sub: "text-white/65", label: "text-white/45", empty: "border-white/15 bg-white/[0.02] text-white/50" }
    : { title: "text-neutral-900", card: "border-black/10 bg-black/[0.02] hover:border-black/25", sub: "text-neutral-600", label: "text-neutral-500", empty: "border-black/15 bg-black/[0.02] text-neutral-500" };

  return (
    <section
      aria-labelledby="creator-portfolio-title"
      className={`${className} transition-[background] duration-700 ${tone.title}`}
      style={{ background: wash ? `radial-gradient(120% 90% at 50% 0%, ${wash}26, transparent 62%)` : undefined }}
      onMouseLeave={() => setWash(null)}
    >
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: theme }}>
            Portfolio
          </p>
          <h2 id="creator-portfolio-title" className="mt-1 font-serif text-2xl leading-tight sm:text-3xl">
            Latest work
          </h2>
        </div>
        {isOwner && (
          <Link to={manageHref} className={`text-xs font-semibold underline ${tone.label} hover:opacity-100`}>
            {projects.length ? "Manage portfolio" : "Add your work"}
          </Link>
        )}
      </div>

      {projects.length === 0 ? (
        <div className={`rounded-2xl border border-dashed p-6 text-center ${tone.empty}`}>
          <Plus className="mx-auto h-6 w-6" />
          <p className="mt-2 text-sm font-semibold">Show your latest work</p>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed">
            Upload up to {MAX_PROJECTS} projects with a photo, a title and a link. Your newest work is always shown first.
          </p>
          <Link to={manageHref} className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-bold" style={{ backgroundColor: theme, color: "#12070f" }}>
            Upload your work
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {projects.map((item) => (
            <article
              key={item.id || item.image_url}
              className={`group overflow-hidden rounded-2xl border transition-colors ${tone.card}`}
              onMouseEnter={() => dominantColor(item.image_url).then(setWash)}
            >
              <button type="button" onClick={() => openProject(item)} className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-transparent" aria-label={`Open ${item.title}`}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={item.image_url} alt={item.title} className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.06]" />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-black/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="pointer-events-none absolute bottom-3 left-4 translate-y-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    View
                  </span>
                </div>
                <div className="p-4">
                  {item.category && (
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: theme }}>
                      {item.category}
                    </span>
                  )}
                  <h3 className="mt-1 font-serif text-lg leading-tight">{item.title}</h3>
                  {item.description && <p className={`mt-1 line-clamp-2 text-sm leading-relaxed ${tone.sub}`}>{item.description}</p>}
                </div>
              </button>
              {item.link_url && (
                <a href={item.link_url} target="_blank" rel="noopener noreferrer" className="mx-4 mb-4 inline-flex items-center gap-1 text-xs font-bold" style={{ color: theme }}>
                  View project <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </article>
          ))}
        </div>
      )}

      <PortfolioLightbox item={active} color={activeColor} onClose={() => { setActive(null); setActiveColor(null); }} />
    </section>
  );
}