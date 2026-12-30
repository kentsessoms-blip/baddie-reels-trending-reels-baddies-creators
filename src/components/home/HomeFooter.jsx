import React from "react";
import { Link } from "react-router-dom";
import BaddieLinkWordmark from "@/components/home/BaddieLinkWordmark";
import CookieSettingsLink from "@/components/privacy/CookieSettingsLink";

// Clean footer: product, creator and company links, with Privacy Policy and
// Terms of Use kept here only.
const GROUPS = [
  {
    title: "Product",
    links: [
      ["Create your BaddieLink", "/register"],
      ["Activate a card", "/register-card"],
      ["Features", "/features"],
      ["Pricing", "/pricing"],
      ["What is a link in bio?", "/link-in-bio"],
    ],
  },
  {
    title: "Creators",
    links: [
      ["BaddieReels", "/reels"],
      ["BaddieTap cards", "/tap"],
      ["BaddiePages", "/baddiepages"],
      ["Ask Jasmine", "/jasmine"],
    ],
  },
  {
    title: "Company",
    links: [
      ["How it works", "/how-it-works"],
      ["Help centre", "/help"],
      ["Log in", "/login"],
    ],
  },
];

export default function HomeFooter() {
  return (
    <footer className="blh-foot">
      <div className="blh-shell">
        <div className="blh-foot-grid">
          <div className="blh-foot-brand">
            <BaddieLinkWordmark />
            <p>One link for everything you do. Built for creators, free to start.</p>
          </div>
          <div className="blh-foot-cols">
            {GROUPS.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h3>{group.title}</h3>
                {group.links.map(([label, to]) => <Link key={label} to={to}>{label}</Link>)}
              </nav>
            ))}
          </div>
        </div>
        <div className="blh-foot-legal">
          <p>© {new Date().getFullYear()} BaddieLink</p>
          <nav aria-label="Legal">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-use">Terms of Use</Link>
            <Link to="/privacy-center">Privacy Center</Link>
            <CookieSettingsLink />
          </nav>
        </div>
      </div>
    </footer>
  );
}