import React from "react";
import { Link } from "react-router-dom";
import { Gem } from "lucide-react";

export default function VerifiedBand() {
  return <section className="bt-verified" id="verified">
    <div className="bt-verified-mark"><Gem /><span>BADDIE</span><strong>VERIFIED</strong></div>
    <div><p className="bt-kicker">A MARK THAT MEANS SOMETHING</p><h2>LOOK THE PART.<br /><span>OWN THE ROOM.</span></h2><p>A Baddie Verified profile puts a polished, unmistakable mark on your presence.</p></div>
    <Link to="/register" className="bt-pill bt-large">Create your profile</Link>
  </section>;
}