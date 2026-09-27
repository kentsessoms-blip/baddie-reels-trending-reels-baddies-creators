import React from "react";
import { Link } from "react-router-dom";

export default function FinalCTA() {
  return <section className="bt-final-cta">
    <p className="bt-kicker">READY TO CONNECT?</p><h2>CREATE YOUR BADDIELINK<br /><span>AND START CONNECTING.</span></h2>
    <div><Link to="/register" className="bt-pill bt-large">Create Free Profile</Link></div>
    <strong>BaddieLink</strong><p>SHARE · CONNECT · FOLLOW · LEVEL UP</p>
  </section>;
}