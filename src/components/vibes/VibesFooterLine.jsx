import React from "react";
import { Link } from "react-router-dom";

export default function VibesFooterLine() {
  return <footer className="border-t border-vibes-paper/10 bg-vibes-surface px-5 py-8 text-center text-vibes-paper"><p className="font-vibes-display text-lg font-bold">Others charge $90/mo for less. Everything here is $10.</p><Link to="/" className="mt-3 inline-block text-xs uppercase tracking-[.18em] text-vibes-muted">BaddieLink</Link></footer>;
}