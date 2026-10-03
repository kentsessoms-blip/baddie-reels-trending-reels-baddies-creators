import React from "react";
import { Link } from "react-router-dom";
import PhoneColorPreview from "@/components/home/PhoneColorPreview";

export default function CreatorSection() {
  return <section className="bt-creator" id="profile">
    <div className="bt-creator-copy"><p className="bt-kicker">THIS IS WHAT THEY SEE</p><h2>BaddieLink is <span>your digital profile.</span></h2><p>The destination behind every BaddieTap: your socials, content, business, and contact links in one profile. Update it once — every tap and scan opens the same profile.</p><strong className="bt-profile-url">baddielink.me/yourname</strong><Link to="/register" className="bt-pill bt-large">Create Your Baddie Profile</Link></div>
    <PhoneColorPreview />
  </section>;
}