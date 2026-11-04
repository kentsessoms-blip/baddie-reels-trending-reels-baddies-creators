import React from "react";
import { UserRound, QrCode, Nfc } from "lucide-react";

const steps = [
  { number: "01", icon: UserRound, title: "Make it yours.", text: "Create your profile. Add your photo, your links, and the things you want people to discover." },
  { number: "02", icon: QrCode, title: "Share your world.", text: "Send your link or let someone scan your QR code. Your free profile works without a physical card." },
  { number: "03", icon: Nfc, title: "Take it offline.", text: "Explore optional NFC products for in-person introductions. Tap compatibility depends on the receiving phone." },
];

export default function TapInSteps() {
  return <section className="ti-how" id="how-it-works">
    <div className="ti-how-heading"><p className="ti-kicker">LESS EXPLAINING. MORE CONNECTING.</p><h2>One profile.<br /><em>Every introduction.</em></h2><p>At the event, across the table, or on the go. Give people a simple way to find you again.</p></div>
    <div className="ti-steps">{steps.map(({ number, icon: Icon, title, text }) => <article key={number}><div className="ti-step-top"><span>{number}</span><Icon size={23} aria-hidden="true" /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
  </section>;
}