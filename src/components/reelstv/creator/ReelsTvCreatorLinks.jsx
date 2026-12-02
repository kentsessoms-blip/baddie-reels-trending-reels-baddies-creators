import React from "react";
import { ArrowUpRight, Link2, Lock } from "lucide-react";

// The creator's own link buttons. A gated link keeps its label but shows no
// destination: the server withholds it until it is unlocked on the full profile.
export default function ReelsTvCreatorLinks({ links }) {
  if (!links.length) return null;

  return (
    <section className="rtv-section" aria-labelledby="rtv-creator-links">
      <div className="rtv-section-head">
        <div className="rtv-section-heading">
          <h2 id="rtv-creator-links" className="rtv-section-title">
            <Link2 size={17} aria-hidden="true" /> Links
          </h2>
        </div>
      </div>

      <div className="rtv-creator-link-list">
        {links.map((link) => (
          link.locked || !link.url ? (
            <span key={link.id} className="rtv-creator-link is-locked">
              <Lock size={15} aria-hidden="true" />
              <span>{link.label}</span>
              <em>Locked</em>
            </span>
          ) : (
            <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="rtv-creator-link">
              <Link2 size={15} aria-hidden="true" />
              <span>{link.label}</span>
              {link.subtitle && <em>{link.subtitle}</em>}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )
        ))}
      </div>
    </section>
  );
}