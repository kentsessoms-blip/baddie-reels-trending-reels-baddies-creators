import React from "react";
import { Link } from "react-router-dom";

export default function PremiumCta() {
  return (
    <section className="pr-section">
      <div className="pr-wrap">
        <div className="pr-cta-box">
          <div>
            <h2>Your username is waiting.</h2>
            <p>Be seen. Be followed. Be unforgettable.</p>
          </div>
          <Link to="/register" className="pr-btn">Claim your BaddieLink</Link>
        </div>
      </div>
    </section>
  );
}