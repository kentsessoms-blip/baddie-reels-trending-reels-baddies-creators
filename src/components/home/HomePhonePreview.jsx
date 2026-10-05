import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, MessageCircle, Share2, QrCode, UserPen, Nfc } from "lucide-react";
import { Image } from "@/components/ui/image";

// HTML preview of the real public /jasmine page (BaddieLink's AI assistant
// persona, using the portrait already published there). Not a member profile:
// no followers, likes, badges, messages or stats. The device links to /jasmine.
const JASMINE_PORTRAIT = "https://base44.app/api/apps/6ab041b4a106539f0880807e/files/mp/public/6ab041b4a106539f0880807e/5ae87830f_jasmine-owner-portrait.jpg";
const TILES = [[UserPen, "Help with my profile"], [Sparkles, "Write my bio"], [Nfc, "Activate my card"]];

export default function HomePhonePreview() {
  return (
    <figure className="bl-device-wrap">
      <Link to="/jasmine" className="bl-device" aria-label="Open Jasmine, BaddieLink's AI assistant page">
        <div className="bl-device-frame">
          <div className="bl-screen">
            <span className="bl-island" aria-hidden="true" />
            <p className="bl-screen-url">baddielink.me/jasmine</p>
            <Image src={JASMINE_PORTRAIT} alt="" className="bl-screen-avatar" />
            <p className="bl-screen-name">Jasmine</p>
            <p className="bl-screen-handle">@jasmine</p>
            <span className="bl-screen-pill"><Sparkles aria-hidden="true" />Baddie AI Assistant</span>
            <p className="bl-screen-bio">Help with your BaddieLink profile, card and account.</p>
            <span className="bl-screen-primary"><MessageCircle aria-hidden="true" />Ask Jasmine</span>
            <div className="bl-screen-row"><span><Share2 aria-hidden="true" />Share</span><span><QrCode aria-hidden="true" />QR</span></div>
            <div className="bl-screen-tiles">
              {TILES.map(([Icon, label]) => <span key={label}><Icon aria-hidden="true" />{label}</span>)}
            </div>
            <p className="bl-screen-foot">AI assistant · not a real person</p>
          </div>
        </div>
      </Link>
      <figcaption className="bl-device-caption">Preview of our AI assistant's page</figcaption>
    </figure>
  );
}