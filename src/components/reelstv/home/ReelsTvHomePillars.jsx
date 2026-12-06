import React from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  CalendarCheck,
  CreditCard,
  Film,
  HandCoins,
  Handshake,
  Link2,
  Store,
  UserCircle,
} from "lucide-react";

// What a creator actually gets, one card per capability. Everything named here
// is a feature that exists in the product; nothing promises a placement, a
// number or a plan benefit that has not been switched on.
const PILLARS = [
  {
    icon: UserCircle,
    title: "Your BaddieLink profile",
    body: "Name, bio, socials and contact options on one page you can update any time. One link, one scan, one tap.",
  },
  {
    icon: Film,
    title: "Reels you publish",
    body: "Post short vertical reels straight from your profile. Every reel is reviewed before it reaches the public feed.",
  },
  {
    icon: Link2,
    title: "Links that work",
    body: "Point your profile at the store, booking page and socials you already use, and track the clicks that come back.",
  },
  {
    icon: Store,
    title: "Your shop",
    body: "List what you sell beside your reels, so a viewer can go from watching to buying without leaving your profile.",
  },
  {
    icon: HandCoins,
    title: "Tips from supporters",
    body: "Let a supporter tip you from the reel they just watched, with the note they wrote attached to it.",
  },
  {
    icon: CalendarCheck,
    title: "Bookings",
    body: "Open session slots on your profile and take booking requests without sending anyone to a third-party scheduler.",
  },
  {
    icon: BarChart3,
    title: "Real analytics",
    body: "Profile visits, reel plays and link clicks, counted from real activity. Nothing is estimated or padded.",
  },
  {
    icon: Handshake,
    title: "Sponsorship inquiries",
    body: "Brand and collaboration messages land in one inbox, tied to the same account that holds your reels.",
  },
  {
    icon: CreditCard,
    title: "BaddieTap",
    body: "A tap card opens that same profile from one tap or scan, so the link you post and the card in your hand match.",
  },
];

export default function ReelsTvHomePillars({ signedIn }) {
  return (
    <section className="rtvh-sec" id="creators" aria-labelledby="rtvh-pillars-title">
      <p className="rtvh-kicker">For creators</p>
      <h2 id="rtvh-pillars-title" className="rtvh-sec-title">
        Everything you need, <em>in one profile.</em>
      </h2>
      <p className="rtvh-sec-lead">
        BaddieReels is the women-creator home inside the Baddie network. Watching is free, and creating
        your profile is free. You decide what is public, and you can change it at any time.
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
          Create your free profile
        </Link>
        <Link to="/reels-tv/plans" className="rtvh-btn rtvh-btn-ghost">
          See memberships
        </Link>
      </div>
    </section>
  );
}