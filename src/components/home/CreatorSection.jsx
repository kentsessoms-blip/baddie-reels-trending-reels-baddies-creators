import React from "react";
import { Link } from "react-router-dom";
import PhoneColorPreview from "@/components/home/PhoneColorPreview";

export default function CreatorSection() {
  return <section className="bt-creator" id="profile">
    <div className="bt-creator-copy"><p className="bt-kicker">THIS IS WHAT THEY SEE</p><h2>Your profile is the <span>real product.</span></h2><p>Make every introduction, collaboration, booking, and new follower feel like you.</p><strong className="bt-profile-url">baddielink.me/yourname</strong><Link to="/register" className="bt-pill bt-large">Create Your Baddie Page</Link></div>
    <PhoneColorPreview />
  </section>;
}