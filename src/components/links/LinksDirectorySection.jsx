import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";

// One destination section: an icon header and its link rows. The first row is
// the section's front door and is highlighted so the way in is obvious.
export default function LinksDirectorySection({ section, accountPath }) {
  const Icon = section.icon;

  return (
    <section className="ld-section" aria-labelledby={`ld-${section.key}`}>
      <header className="ld-head">
        <span className="ld-icon"><Icon size={20} aria-hidden="true" /></span>
        <div>
          <h2 className="ld-name" id={`ld-${section.key}`}>{section.label}</h2>
          <p className="ld-sub">{section.sub}</p>
        </div>
      </header>

      <ul className="ld-rows">
        {section.links.map((row, index) => {
          const className = index === 0 ? "ld-row ld-row-primary" : "ld-row";
          const body = (
            <>
              <span className="ld-row-body">
                <span className="ld-row-label">{row.label}</span>
                <span className="ld-row-note">{row.note}</span>
              </span>
              {row.href
                ? <ExternalLink size={16} aria-hidden="true" />
                : <ArrowRight size={16} aria-hidden="true" />}
            </>
          );

          return (
            <li key={row.label}>
              {row.href ? (
                <a className={className} href={row.href} target="_blank" rel="noreferrer">
                  {body}
                </a>
              ) : (
                <Link className={className} to={row.auth ? accountPath : row.to}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}