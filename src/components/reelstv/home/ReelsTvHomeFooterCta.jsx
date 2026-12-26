import React from "react";
import { Link } from "react-router-dom";
import { Play, UserPlus } from "lucide-react";

// Closing band: the last two ways in.
export default function ReelsTvHomeFooterCta({ signedIn }) {
  return (
    <section className="rtvh-final" aria-labelledby="rtvh-final-title">
      <p className="rtvh-kicker">Not just a look. A whole brand.</p>
      <h2 id="rtvh-final-title">
        The stage is yours. <em>Make your mark.</em>
      </h2>
      <p>
        One Baddie account. One profile. Every reel, link, tap and tip pointing at the same you.
      </p>
      <div className="rtvh-ctas rtvh-final-ctas">
        <Link to={signedIn ? "/dashboard" : "/register"} className="rtvh-btn rtvh-btn-primary">
          <UserPlus size={15} aria-hidden="true" /> {signedIn ? "Open Creator Studio" : "Create my free profile"}
        </Link>
        <Link to="/reels" className="rtvh-btn rtvh-btn-ghost">
          <Play size={15} className="fill-current" aria-hidden="true" /> Watch Reels
        </Link>
      </div>
    </section>
  );
}
