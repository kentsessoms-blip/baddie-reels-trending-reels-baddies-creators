import React from "react";
import { Link } from "react-router-dom";
import { Link2, Sparkles, Store, Users } from "lucide-react";

const PILLARS = [
  {
    icon: Link2,
    title: "A BaddieLink profile",
    body:
      "Your name, bio, socials and contact options on one page you can update any time. One link, one scan, one tap.",
  },
  {
    icon: Users,
    title: "Opt-in discovery",
    body:
      "Creators can opt in to be found by category, country and city. Private by default, and listed only after your own consent and an approval.",
  },
  {
    icon: Store,
    title: "Links, shop and tips",
    body:
      "Point your profile at the store, booking page and links you already use, and let supporters tip you from the reel they just watched.",
  },
  {
    icon: Sparkles,
    title: "A creator AI assistant",
    body:
      "Ask Jasmine answers the questions you get asked most, on your profile and in your dashboard, tied to your own Baddie account.",
  },
];

// Four cards, one per capability. Everything named here is a page that exists.
export default function ReelsTvHomePillars({ signedIn }) {
  return (
    <section className="rtvh-sec" id="how" aria-labelledby="rtvh-pillars-title">
      <p className="rtvh-kicker">One link. The whole you.</p>
      <h2 id="rtvh-pillars-title" className="rtvh-sec-title">
        How BaddieReels <em>connects you.</em>
      </h2>
      <p className="rtvh-sec-lead">
        BaddieReels is the women-creator home inside the Baddie network. It brings reels, a
        BaddieLink profile, community discovery, your shop and your creator AI together in one
        account. You decide what is public, and you can change it at any time.
      </p>

      <div className="rtvh-pillars">
        {PILLARS.map((pillar) => (
          <article key={pillar.title} className="rtvh-pillar">
            <span className="rtvh-pillar-icon" aria-hidden="true">
              <pillar.icon size={17} />
            </span>
            <h3>{pillar.title}</h3>
            <p>{pillar.body}</p>
          </article>
        ))}
      </div>

      <div className="rtvh-sec-ctas">
        <Link to={signedIn ? "/dashboard" : "/register"} className="rtvh-btn rtvh-btn-primary">
          Create your profile
        </Link>
        <Link to="/reels" className="rtvh-btn rtvh-btn-ghost">
          Explore BaddieReels
        </Link>
      </div>
    </section>
  );
}