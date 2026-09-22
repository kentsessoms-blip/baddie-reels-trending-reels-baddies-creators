import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Music2, Youtube, ShoppingBag, Globe2 } from "lucide-react";

export default function CreatorSection() {
  return <section className="bt-creator">
    <div className="bt-creator-copy"><h2>YOUR BADDIE.<br />YOUR LINKS.<br /><span>YOUR LOOK.</span></h2><p>Upload your photo, choose your colors, add your bio and username, then connect the platforms people need.</p><Link to="/register" className="bt-pill bt-large">Create Free Profile →</Link></div>
    <div className="bt-phone"><div className="bt-phone-avatar">J</div><b>@PrettyBaddie</b>{[[Instagram,"Instagram"],[Music2,"TikTok"],[Youtube,"YouTube"],[ShoppingBag,"My Shop"],[Globe2,"Website"]].map(([Icon,label]) => <div className="bt-phone-link" key={label}><Icon />{label}</div>)}<span>Tap to Connect</span></div>
    <div className="bt-checks"><em>✓ Easy</em><em>✓ Fast</em><em>✓ Clean</em><em>✓ Powerful</em></div>
  </section>;
}