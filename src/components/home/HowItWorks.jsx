import React from "react";
import { KeyRound, Smartphone, QrCode, Sticker, ArrowRight, UserRound } from "lucide-react";

const flows = [
  ["nfc-keychain", KeyRound, "NFC Keychain", "Tap Phone"],
  ["nfc-sticker", Sticker, "NFC Sticker", "Tap Phone"],
  ["phone-tap", Smartphone, "Phone", "Phone"],
  ["qr-code", QrCode, "QR Code", "Scan"],
];
export default function HowItWorks() {
  return <section className="bt-how-it-works" id="how-it-works">
    <div className="bt-section-title"><p className="bt-kicker">HOW IT WORKS</p><h2>BaddieTap opens <span>your BaddieLink.</span></h2><p>The product shares it. Your profile makes the introduction.</p></div>
    <div className="bt-share-flows">{flows.map(([id, Icon, source, action]) => <article id={id} key={id}>
      <div><Icon aria-hidden="true" /><strong>{source}</strong></div><ArrowRight className="bt-flow-arrow" aria-hidden="true" />
      <div><Smartphone aria-hidden="true" /><strong>{action}</strong></div><ArrowRight className="bt-flow-arrow" aria-hidden="true" />
      <div><UserRound aria-hidden="true" /><strong>BaddieLink Profile</strong></div>
    </article>)}</div>
    <p className="bt-flow-note">Every path connects to the same BaddieLink profile and account. Phone-to-phone sharing uses your profile link or QR code; NFC support depends on the device.</p>
  </section>;
}