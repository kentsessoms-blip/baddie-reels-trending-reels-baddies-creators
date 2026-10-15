import React from "react";
import { Link } from "react-router-dom";
import BaddieLinkWordmark from "@/components/home/BaddieLinkWordmark";

const groups = [
  { title: "BaddieLink", links: [["Create profile", "/register"], ["Features", "/features"], ["How it works", "/how-it-works"], ["Pricing", "/pricing"], ["Link in bio", "/link-in-bio"], ["Digital profile", "/digital-profile"], ["Baddie Reels", "/reels"], ["BadBoys.bio", "https://badboys.bio"], ["BaddieClubs.com", "https://baddieclubs.com"], ["Log in", "/login"]] },
  { title: "Link in Bio", links: [["Free link in bio", "/link-in-bio"], ["Instagram link in bio", "/instagram-link-in-bio"], ["TikTok link in bio", "/tiktok-link-in-bio"], ["Creator link in bio", "/creator-link-in-bio"], ["Linktree alternative", "/linktree-alternative"], ["Beacons alternative", "/beacons-alternative"]] },
  { title: "Shop", links: [["Cards & keychains", "/tap"], ["Activate my card", "/register-card"], ["Phone sticker", "/#tap-offer"]] },
  { title: "Explore", links: [["Africa", "/africa"], ["Europe", "/europe"], ["Asia", "/asia"], ["Florida", "/florida"], ["New York", "/new-york"], ["Texas", "/texas"], ["California", "/california"], ["Vegas", "/vegas"], ["HBCU Baddies", "/hbcu-baddies"]] },
  { title: "Support", links: [["Help center", "/help"], ["Privacy", "/privacy-policy"], ["Terms", "/terms-of-use"]] },
];

export default function HomeFooter() {
  return (
    <footer id="footer" className="border-t border-bl-ivory/10 bg-bl-ink px-5 pb-10 pt-16 text-bl-ivory sm:px-8" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <div className="mx-auto max-w-[1280px] lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BaddieLinkWordmark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-bl-ivory/60">Your Link. Your Look. Your World. One profile for everything you do.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {groups.map((g) => (
              <nav key={g.title} aria-label={g.title}>
                <h3 className="mb-4 text-xs font-bold uppercase tracking-[.18em] text-bl-ivory/80">{g.title}</h3>
                <div className="flex flex-col gap-2.5">
                  {g.links.map(([label, to]) => to.startsWith("http") ? <a key={label} href={to} className="text-sm text-bl-ivory/60 transition-colors hover:text-bl-ivory focus:outline-none focus-visible:text-bl-ivory focus-visible:underline">{label}</a> : <Link key={label} to={to} className="text-sm text-bl-ivory/60 transition-colors hover:text-bl-ivory focus:outline-none focus-visible:text-bl-ivory focus-visible:underline">{label}</Link>)}
                </div>
              </nav>
            ))}
          </div>
        </div>
        <p className="mt-14 border-t border-bl-ivory/10 pt-6 text-xs text-bl-ivory/50">© {new Date().getFullYear()} BaddieLink. One link. One profile. Every way to connect.</p>
      </div>
    </footer>
  );
}