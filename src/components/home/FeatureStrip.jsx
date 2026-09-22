import React from "react";
import { Smartphone, Link2, ShieldCheck, Users, BarChart3, CreditCard, QrCode, LockKeyhole } from "lucide-react";

const features = [[Smartphone,"Tap Phones","Connect instantly"],[Link2,"One Profile","All your links"],[ShieldCheck,"Your Identity","Your style, your page"],[Users,"Meet People","Make connections"],[BarChart3,"See Activity","Understand your reach"],[CreditCard,"NFC Cards","Tap to share"],[QrCode,"QR Ready","Scan to open"],[LockKeyhole,"Public / Private","Control access"]];

export default function FeatureStrip() {
  return <section className="bt-feature-wrap" id="features"><div className="bt-section-title"><h2>TAP INTO A <span>BIGGER YOU.</span></h2><p>Your BaddieTap is more than another link page.</p></div><div className="bt-feature-grid">{features.map(([Icon,title,text]) => <article key={title}><Icon /><h3>{title}</h3><p>{text}</p></article>)}</div></section>;
}