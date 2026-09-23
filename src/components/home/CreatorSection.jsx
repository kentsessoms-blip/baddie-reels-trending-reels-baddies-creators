import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck } from "lucide-react";

const profileLinks = ["Instagram", "TikTok", "Snapchat", "YouTube", "X", "Facebook", "Website", "Cash App", "Venmo", "Custom Link"];

export default function CreatorSection() {
  return <section className="bt-creator" id="profile">
    <div className="bt-creator-copy"><p className="bt-kicker">YOUR BADDIE. YOUR LINKS. YOUR LOOK.</p><h2>Make it <span>unmistakably you.</span></h2><p>Customize your photo, username, bio, colors, and links anytime.</p><strong className="bt-profile-url">baddietap.com/yourname</strong><Link to="/register" className="bt-pill bt-large">Create Your Profile</Link></div>
    <div className="bt-profile-card"><div className="bt-phone-avatar">J</div><h3>@yourname <BadgeCheck /></h3><p>Your bio goes here</p><div className="bt-profile-links">{profileLinks.map((label) => <span key={label}>{label}</span>)}</div><b>Tap to Connect</b></div>
  </section>;
}