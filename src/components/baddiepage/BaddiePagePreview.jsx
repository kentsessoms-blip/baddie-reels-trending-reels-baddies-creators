import React from "react";
import { Instagram, Play, ShoppingBag, Mail, ArrowUpRight, Link2, Sparkles } from "lucide-react";

const links = [
  { icon: Instagram, title: "Follow my everyday", subtitle: "Socials & the moments in between" },
  { icon: Play, title: "Watch my BaddieVibes", subtitle: "A little more of my world" },
  { icon: ShoppingBag, title: "Shop my favorites", subtitle: "Things I love, all in one place" },
  { icon: Mail, title: "Let’s work together", subtitle: "Big ideas start with a hello" },
];

export default function BaddiePagePreview() {
  return <figure className="bp-preview">
    <div className="bp-preview-note"><Sparkles size={18} /> A little you. A lot of possibility.</div>
    <div className="bp-profile-card" aria-label="Illustrative link-in-bio profile, not a live creator page">
      <div className="bp-profile-cover"><span>YOUR WORLD,<br /><em>unfiltered.</em></span><Sparkles size={28} /></div>
      <div className="bp-profile-body">
        <div className="bp-avatar" aria-hidden="true">you.</div>
        <h2>Your name here</h2><p>Creator. Dreamer. Doing my thing.</p>
        <div className="bp-example-links">{links.map(({ icon: Icon, title, subtitle }) => <div className="bp-example-link" key={title}><Icon size={20} /><div><strong>{title}</strong><small>{subtitle}</small></div><ArrowUpRight size={16} /></div>)}</div>
        <span className="bp-profile-signature">baddiepage <span>×</span> baddielink</span>
      </div>
    </div>
    <figcaption><Link2 size={15} /><span>Illustrative profile · Your page, your links</span></figcaption>
  </figure>;
}