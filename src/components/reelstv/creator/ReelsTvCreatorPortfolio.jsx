import React from "react";
import { ArrowUpRight, Briefcase, Globe, MapPin, Sparkles } from "lucide-react";
import CreatorPortfolio from "@/components/portfolio/CreatorPortfolio";
import ReelsTvCreatorLinks from "@/components/reelstv/creator/ReelsTvCreatorLinks";

// The creator's portfolio: who they are, the media they link out to, then the
// work they chose to feature. Every block comes from the public profile
// projection, so a missing piece simply does not appear and nothing is invented.
export default function ReelsTvCreatorPortfolio({ profile, links = [], portfolio = [] }) {
  const facts = [
    profile.occupation ? { icon: Briefcase, label: profile.occupation } : null,
    profile.location ? { icon: MapPin, label: profile.location } : null,
  ].filter(Boolean);

  const hasAbout = !!profile.bio || facts.length > 0 || !!profile.website;

  return (
    <section className="rtv-section" aria-labelledby="rtv-creator-portfolio">
      <div className="rtv-section-head">
        <div className="rtv-section-heading">
          <h2 id="rtv-creator-portfolio" className="rtv-section-title">
            <Sparkles size={17} aria-hidden="true" /> Portfolio
          </h2>
          <p className="rtv-section-sub">About, links and featured work</p>
        </div>
      </div>

      {hasAbout && (
        <div className="rtv-pf-about">
          {profile.bio && (
            <>
              <p className="rtv-pf-kicker">About</p>
              <p className="rtv-pf-bio">{profile.bio}</p>
            </>
          )}
          {(facts.length > 0 || profile.website) && (
            <div className="rtv-pf-facts">
              {facts.map((fact) => (
                <span key={fact.label} className="rtv-pf-fact">
                  <fact.icon size={13} aria-hidden="true" />
                  {fact.label}
                </span>
              ))}
              {profile.website && (
                <a
                  className="rtv-pf-fact"
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe size={13} aria-hidden="true" />
                  Website
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      <ReelsTvCreatorLinks links={links} />

      <CreatorPortfolio items={portfolio} theme="#ff1493" dark className="rtv-pf-work" />

      {portfolio.length === 0 && (
        <div className="rtv-pf-empty">
          <p className="rtv-pf-empty-title">
            <Sparkles size={14} aria-hidden="true" /> No featured work yet
          </p>
          <p className="rtv-pf-empty-body">
            @{profile.username} hasn't added portfolio pieces. Only the work they publish appears here.
          </p>
        </div>
      )}
    </section>
  );
}