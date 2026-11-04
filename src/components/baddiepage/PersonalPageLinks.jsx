import React, { useState } from "react";
import { Lock, ArrowUpRight } from "lucide-react";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";

export default function PersonalPageLinks({ links, onOpen, onTrack }) {
  const [showAdult, setShowAdult] = useState(false);
  const visible = links.filter(link => !link.is_18_plus || showAdult);
  return <section aria-label="Profile links">
    {links.some(link => link.is_18_plus) && <button className="personal-page-button" onClick={() => setShowAdult(!showAdult)}>{showAdult ? "Hide" : "Show"} 18+ links</button>}
    <div className="personal-page-links">{visible.map(link => link.category === "promo" ? <article className="personal-page-panel" key={link.id}><h2>{link.promo_headline || link.label}</h2><p>{link.promo_supporting_line}</p><a className="personal-page-accent" href={link.promo_button_action === "contact" ? "#contact-form" : link.promo_button_url} onClick={() => onTrack(link)}>{link.promo_button_label || "Learn more"}</a></article> : <a key={link.id} href={link.access_level && link.access_level !== "public" ? "#" : link.url} onClick={event => onOpen(event, link)} target="_blank" rel="noopener noreferrer" className="personal-page-link"><ServiceBadge link={link} size={28} /><strong>{link.label}</strong>{link.is_live && <small>LIVE</small>}{link.is_18_plus && <small>18+</small>}{link.access_level && link.access_level !== "public" ? <Lock size={14} /> : <ArrowUpRight size={14} />}</a>)}</div>
    {!links.length && <p className="personal-page-empty">No links added yet.</p>}
  </section>;
}