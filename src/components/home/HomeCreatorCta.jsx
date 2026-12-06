import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// The closing creator call to action, on the same BaddieLink pink.
export default function HomeCreatorCta() {
  return (
    <section className="blh-cta" aria-labelledby="blh-cta-title">
      <div className="blh-shell">
        <div className="blh-cta-card">
          <h2 id="blh-cta-title">Your link is waiting.</h2>
          <p>
            Claim your handle, add your links and share one profile everywhere. Free to start, and every
            Baddie product lives behind the same login.
          </p>
          <div className="blh-cta-actions">
            <Link to="/register" className="blh-btn blh-btn-primary">
              Create your BaddieLink <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/login" className="blh-btn blh-btn-ghost">Log in</Link>
          </div>
        </div>
      </div>
    </section>
  );
}