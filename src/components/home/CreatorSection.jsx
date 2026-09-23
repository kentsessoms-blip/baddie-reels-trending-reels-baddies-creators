import React from "react";
import { Link } from "react-router-dom";
import { Gem } from "lucide-react";

const profileLinks = ["Instagram", "TikTok", "Snapchat", "Shop My Look", "Book Me", "My Store", "Tip Me", "Work With Me"];

export default function CreatorSection() {
  return <section className="bt-creator" id="profile">
    <div className="bt-creator-copy"><p className="bt-kicker">THIS IS WHAT THEY SEE</p><h2>Your profile is the <span>real product.</span></h2><p>Make every introduction, collaboration, booking, and new follower feel like you.</p><strong className="bt-profile-url">baddietap.com/yourname</strong><Link to="/register" className="bt-pill bt-large">Create Your Baddie Page</Link></div>
    <div className="bt-profile-phone"><div className="bt-phone-speaker" /><div className="bt-profile-screen"><div className="bt-phone-avatar">J</div><h3>@yourname <span className="bt-diamond-badge"><Gem /></span></h3><p className="bt-verified-copy">VERIFIED BADDIE</p><p className="bt-demo-bio">Your beauty. Your business. Your world.</p><div className="bt-profile-links">{profileLinks.map((label) => <span key={label}>{label}</span>)}</div></div></div>
  </section>;
}