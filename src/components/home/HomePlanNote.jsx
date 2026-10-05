import React from "react";
import { Link } from "react-router-dom";

// Permanent Free vs optional Premium, stated plainly under the claim bar.
// Personal AI is not live on profiles yet, so it is labeled coming soon.
export default function HomePlanNote() {
  return (
    <div className="bl-plans">
      <p className="bl-plan"><strong>Free forever</strong><span>5 active links, QR code and analytics. No card.</span></p>
      <p className="bl-plan"><strong>Premium · $10/month</strong><span>Unlimited links and Premium themes. Personal AI coming soon.</span></p>
      <p className="bl-plans-trial">14-day Premium trial with no card and no automatic charges. <Link to="/pricing">Compare plans</Link></p>
    </div>
  );
}