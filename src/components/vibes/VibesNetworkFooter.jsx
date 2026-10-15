import React from "react";
import { Link } from "react-router-dom";

export default function VibesNetworkFooter() {
  return <footer className="border-t border-vibes-paper/10 bg-vibes-panel px-5 py-10 text-vibes-paper sm:px-8"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 sm:flex-row sm:items-end"><div><p className="text-xs font-black uppercase tracking-[.22em] text-vibes-pink">The BaddieLink Network</p><h2 className="mt-2 font-vibes-display text-3xl font-bold">More ways to own your world.</h2></div><div className="flex flex-wrap gap-3"><Link to="/" className="rounded-full border border-vibes-paper/20 px-5 py-3 text-sm font-bold">BaddieLink.me</Link><a href="https://baddieclubs.com" target="_blank" rel="noreferrer" className="rounded-full border border-vibes-paper/20 px-5 py-3 text-sm font-bold">BaddieClubs.com</a></div></div></footer>;
}