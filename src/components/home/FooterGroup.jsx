import React from "react";
import { Link } from "react-router-dom";

export default function FooterGroup({ title, links }) {
  return <nav aria-label={title}>
    <h3 className="mb-3 text-xs font-bold uppercase tracking-widest text-background">{title}</h3>
    <div className="flex flex-wrap gap-x-4 gap-y-3">
      {links.map(([label, to]) => <Link key={label} to={to} className="text-sm text-background/70 hover:text-background focus-visible:text-background">{label}</Link>)}
    </div>
  </nav>;
}