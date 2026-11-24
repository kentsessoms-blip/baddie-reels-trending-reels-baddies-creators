import React from "react";
import { Link } from "react-router-dom";

export default function VibesFooterLine() {
  return <footer className="border-t border-vibes-paper/10 bg-vibes-surface px-5 py-8 text-center text-vibes-paper">
    <nav className="flex flex-wrap justify-center gap-x-5 gap-y-3 text-xs font-semibold text-vibes-muted" aria-label="Baddie Reels footer">
      <a href="https://baddieclubs.com" target="_blank" rel="noreferrer">BaddieClubs</a>
      <a href="https://baddielink.me" target="_blank" rel="noreferrer">BaddieLink.me</a>
      <Link to="/vibes/welcome">Welcome</Link>
      <Link to="/terms-of-use">Terms of Use</Link>
      <Link to="/privacy-policy">Privacy Policy</Link>
    </nav>
  </footer>;
}