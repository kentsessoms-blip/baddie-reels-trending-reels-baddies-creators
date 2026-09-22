import React from "react";
import { Link } from "react-router-dom";

export default function FinalCTA() {
  return <section className="bt-final-cta">
    <p className="bt-kicker">READY TO GET TAPPED?</p><h2>CREATE YOUR BADDIETAP<br /><span>AND START CONNECTING.</span></h2>
    <div><Link to="/register" className="bt-pill bt-large">Create Free Profile</Link><Link to="/order" className="bt-outline bt-large">Order Your Baddie Tap</Link></div>
    <strong>BaddieTap.com</strong><p>TAP 💗 CONNECT 💗 FOLLOW 💗 LEVEL UP</p>
  </section>;
}