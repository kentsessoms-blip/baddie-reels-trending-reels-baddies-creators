import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Instagram, Music2, Youtube, MessageCircle } from "lucide-react";

// Floating phone preview — clearly labeled "Preview". Shows an illustrative
// BaddieLink profile using the owner-supplied Jasmine portrait. No fabricated
// follower counts, verification badges, or likes. Voice is honestly labeled
// "Coming soon". The "Meet Jasmine" link routes to the real /jasmine route.
const JASMINE_PORTRAIT = "https://base44.app/api/apps/6ab041b4a106539f0880807e/files/mp/public/6ab041b4a106539f0880807e/5ae87830f_jasmine-owner-portrait.jpg";

export default function HomePhonePreview() {
  return (
    <div className="cine-phone-wrap">
      <span className="cine-phone-label">Preview</span>
      <div className="cine-phone">
        <div className="cine-phone-notch" />
        <div className="cine-phone-screen">
          <div className="cine-phone-avatar">
            <img src={JASMINE_PORTRAIT} alt="Jasmine profile preview" loading="lazy" />
          </div>
          <p className="cine-phone-name">Jasmine</p>
          <p className="cine-phone-handle">@jasmine</p>
          <span className="cine-phone-badge"><Sparkles className="h-3 w-3" /> Baddie AI Assistant</span>
          <div className="cine-phone-links">
            <div className="cine-phone-link"><Instagram className="h-4 w-4" /> Instagram</div>
            <div className="cine-phone-link"><Music2 className="h-4 w-4" /> TikTok</div>
            <div className="cine-phone-link"><Youtube className="h-4 w-4" /> YouTube</div>
          </div>
          <Link to="/jasmine" className="cine-phone-ai">
            <MessageCircle className="h-4 w-4" /> Meet Jasmine
          </Link>
          <p className="cine-phone-voice"><strong>Voice</strong> · Coming soon</p>
        </div>
      </div>
    </div>
  );
}