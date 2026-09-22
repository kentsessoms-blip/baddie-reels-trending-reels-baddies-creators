import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";

const profileLinks = ["Instagram", "TikTok", "Snapchat", "YouTube", "X", "Facebook", "Website", "Cash App", "Venmo", "Custom Link"];

export default function CreatorSection() {
  return <section className="bt-creator" id="profile">
    <div className="bt-creator-copy"><p className="bt-kicker">YOUR BADDIETAP IDENTITY</p><h2>ONE PROFILE.<br /><span>ALL OF YOU.</span></h2><p>Update your photo, username, social links, contact details, and business anytime. Your BaddieTap URL and connected products keep working.</p><strong className="bt-profile-url">BaddieTap.com/Jasmine</strong><Link to="/register" className="bt-pill bt-large">Claim Your Free Profile</Link></div>
    <div className="bt-profile-card"><div className="bt-phone-avatar">J</div><h3>@Jasmine <BadgeCheck /></h3><p>Baddie Verified</p><div className="bt-profile-links">{profileLinks.map((label) => <span key={label}>{label}</span>)}</div><b>Tap to Connect</b></div>
  </section>;
}