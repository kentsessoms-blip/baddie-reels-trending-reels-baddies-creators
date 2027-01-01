import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { normalizeClaimHandle, rememberClaimHandle } from "@/lib/claimHandle";

// The premium hero: headline, handle claim and the creator phone stage. The
// Handle field carries a session-only hint into the real sign-up page.
// It is never reserved or created here.
export default function PremiumHero({ showDemo = true }) {
  const [handle, setHandle] = useState("");
  const [handleError, setHandleError] = useState("");
  const navigate = useNavigate();

  // Sign-up is the real account flow; the handle they typed is carried over as
  // a hint only, never registered on this page.
  const claim = (event) => {
    event.preventDefault();
    const username = normalizeClaimHandle(handle);
    if (username.length < 2) { setHandleError("Enter at least 2 letters, numbers or underscores."); return; }
    if (!rememberClaimHandle(username)) { setHandleError("Your browser could not remember that name. Enable session storage or use Get started."); return; }
    navigate("/register");
  };

  return (
    <section className="pr-hero">
      <div className="pr-wrap pr-hero-grid">
        <div className="pr-hero-copy">
          <div className="pr-kicker">Your creator business starts here</div>
          <h1>Your Links.<br />Your <span>Reels.</span><br />Your World.</h1>
          <p className="pr-lead">
            Build your creator website, get discovered through Reels and connect your audience to your links, services and shop. One account powers it all.
          </p>
          <form className="pr-claim" onSubmit={claim}>
            <label className="pr-handle">
              <span>baddielink.me/</span>
              <input
                aria-label="Choose your username"
                placeholder="yourname"
                autoComplete="off"
                maxLength={24}
                value={handle}
                aria-describedby="pr-claim-hint"
                onChange={(event) => { setHandle(normalizeClaimHandle(event.target.value)); setHandleError(""); }}
              />
            </label>
            <button className="pr-btn" type="submit">Claim your link</button>
          </form>
          <p id="pr-claim-hint" className="pr-claim-hint" aria-live="polite">{handleError || (handle ? "Availability is confirmed after sign-up." : "Choose a free username; letters, numbers and underscores.")}</p>
          <div className="pr-hero-links">
            <span>Free to start. Made to stand out.</span>
            <Link className="pr-play-small" to="/reels"><b>▶</b> Explore Reels</Link>
          </div>
        </div>

        {showDemo && <div className="pr-stage" aria-label="Example BaddieLink creator profile and short video feed">
          <div className="pr-halo" />

          <div className="pr-phone pr-side pr-left">
            <div className="pr-screen">
              <div className="pr-portrait pr-p2" />
              <div className="pr-topbar">9:41 <span>•••</span></div>
              <div className="pr-side-icons">♡<br />◯<br />↗</div>
              <div className="pr-side-caption">
                <strong>@marialuxe</strong>
                <p>City nights, main character energy.</p>
              </div>
            </div>
          </div>

          <div className="pr-phone pr-side pr-right">
            <div className="pr-screen">
              <div className="pr-portrait pr-p3" />
              <div className="pr-topbar">9:41 <span>•••</span></div>
              <div className="pr-side-icons">♡<br />◯<br />↗</div>
              <div className="pr-side-caption">
                <strong>@itsnina</strong>
                <p>After dark in the city.</p>
              </div>
            </div>
          </div>

          <div className="pr-phone pr-middle">
            <div className="pr-screen">
              <div className="pr-profile-cover" />
              <div className="pr-notch" />
              <div className="pr-topbar">9:41 <span>▮▮▮</span></div>
              <div className="pr-profile-body">
                <div className="pr-avatar" />
                <h3>Jada Monroe <span className="pr-verified">✦</span></h3>
                <p>Creator · Style · Lifestyle</p>
                <div className="pr-socials" aria-hidden="true">◎　♪　▶　✉</div>
                <div className="pr-profile-link pr-primary">Shop my favorite looks</div>
                <div className="pr-profile-link">My latest video</div>
                <div className="pr-profile-link">Book a collab</div>
                <div className="pr-mini-label">My Reels</div>
                <div className="pr-mini-reels">
                  <div className="pr-portrait pr-p1">▶</div>
                  <div className="pr-portrait pr-p2">▶</div>
                  <div className="pr-portrait pr-p3">▶</div>
                </div>
                <div className="pr-phone-brand">BADDIE<span>LINK</span></div>
              </div>
            </div>
          </div>

          <div className="pr-float-tag pr-tag-one">
            <span>▶</span>
            <div>Made for Reels<small>Get discovered</small></div>
          </div>
          <div className="pr-float-tag pr-tag-two">
            <span>↗</span>
            <div>One link. All you.<small>Build your brand</small></div>
          </div>
        </div>}
      </div>
    </section>
  );
}