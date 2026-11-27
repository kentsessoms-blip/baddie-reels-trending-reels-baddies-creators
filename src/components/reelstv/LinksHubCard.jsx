import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";

// One destination in the Links directory. An external destination (BaddieClubs
// lives on its own site) opens in a new tab and says so; every in-app
// destination is a normal route link.
export default function LinksHubCard({ destination }) {
  const { label, note, icon: Icon, to, href } = destination;

  const body = (
    <>
      <span className="lh-card-icon"><Icon size={20} aria-hidden="true" /></span>
      <h2 className="lh-card-title">{label}</h2>
      <p className="lh-card-note">{note}</p>
      <span className="lh-card-foot">
        {href ? (
          <>
            <ExternalLink size={13} aria-hidden="true" /> Opens baddieclubs.com
          </>
        ) : (
          <>
            Open <ArrowRight size={14} aria-hidden="true" />
          </>
        )}
      </span>
    </>
  );

  if (href) {
    return (
      <a className="lh-card" href={href} target="_blank" rel="noreferrer">
        {body}
      </a>
    );
  }

  return (
    <Link className="lh-card" to={to}>
      {body}
    </Link>
  );
}