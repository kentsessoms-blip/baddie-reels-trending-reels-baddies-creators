import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";

export default function VerifiedBand() {
  return <section className="bt-verified" id="verified">
    <div className="bt-verified-mark"><BadgeCheck /><span>BADDIE</span><strong>VERIFIED</strong></div>
    <div><p className="bt-kicker">GET BADDIE VERIFIED</p><h2>STAND OUT WITH A <span>VERIFIED PROFILE.</span></h2><p>Build your profile, grow your following, promote your brand, and make real connections.</p></div>
    <Link to="/register" className="bt-pill bt-large">Create your profile</Link>
  </section>;
}