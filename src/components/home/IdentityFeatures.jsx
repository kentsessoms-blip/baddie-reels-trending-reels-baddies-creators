import React from "react";
import { Link2, Palette, AtSign, QrCode, Wifi, LockKeyhole, RefreshCw, BriefcaseBusiness, BarChart3, BadgeCheck } from "lucide-react";

const benefits = [[Link2,"All your links in one place"],[Palette,"Custom profile"],[AtSign,"Personal BaddieTap URL"],[QrCode,"QR code"],[Wifi,"NFC ready"],[LockKeyhole,"Public/private controls"],[RefreshCw,"Change your links anytime"],[BriefcaseBusiness,"Creator & business links"],[BarChart3,"Analytics"],[BadgeCheck,"Baddie Verified option"]];

export default function IdentityFeatures() {
  return <section className="bt-identity" id="identity">
    <div className="bt-section-title"><p className="bt-kicker">MORE THAN A LINK.</p><h2>IT’S YOUR <span>BADDIE IDENTITY.</span> 👑</h2></div>
    <div className="bt-identity-grid">{benefits.map(([Icon,label]) => <div key={label}><Icon /><span>{label}</span></div>)}</div>
  </section>;
}