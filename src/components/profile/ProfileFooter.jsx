import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Clapperboard, Sparkles } from "lucide-react";
import { hasGoodContrast } from "@/lib/profileTheme";
import ProfileReportDialog from "@/components/profile/ProfileReportDialog";
import ProfileAboutDialog from "@/components/profile/ProfileAboutDialog";
import CookieSettingsLink from "@/components/privacy/CookieSettingsLink";
import VibesCreateLink from "@/components/vibes/welcome/VibesCreateLink";
import "@/components/profile/profile-footer.css";

// Own-brand footer for public BaddieLink profiles.
// Destinations are real routes/features only:
//   Create Your BaddieLink -> /register          (the signup + onboarding entry point)
//   Create a Vibe          -> /vibes?create=1    (the canonical BaddieVibes
//                             composer; logged-out visitors sign in first and
//                             resume at the composer instead of their profile)
//   Privacy                -> /privacy-policy    (BaddieLink policy)
//   Terms                  -> /terms-of-use      (BaddieLink policy)
//   Explore                -> /vibes             (public BaddieVibes discovery feed)
//   More from BaddieLink   -> /features          (public product page)
// Report and About this profile open first-party dialogs.
export default function ProfileFooter({ profile, theme = "#ec4899" }) {
  const [reportOpen, setReportOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const ctaText = hasGoodContrast("#ffffff", theme) ? "#ffffff" : "#111111";

  return (
    <footer className="hp-footer">
      <div className="hp-footer-ctas">
        <Link
          to="/register"
          className="hp-footer-cta"
          style={{ background: `linear-gradient(135deg, ${theme}, ${theme}cc)`, color: ctaText }}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Create Your BaddieLink
        </Link>
        <VibesCreateLink className="hp-footer-cta hp-footer-cta-vibe" icon={Clapperboard} />
      </div>

      <p className="hp-footer-tagline">Your Link. Your Look. Your World. One profile for everything you do.</p>

      <nav className="hp-footer-links" aria-label="BaddieLink profile footer">
        <button type="button" className="hp-footer-link" onClick={() => setReportOpen(true)}>
          Report
        </button>
        <Link className="hp-footer-link" to="/privacy-policy">
          Privacy
        </Link>
        <Link className="hp-footer-link" to="/terms-of-use">
          Terms
        </Link>
        <Link className="hp-footer-link" to="/privacy-center">
          Privacy Center
        </Link>
        <CookieSettingsLink className="hp-footer-link" />
        <Link className="hp-footer-link" to="/vibes">
          Explore
        </Link>
        <button type="button" className="hp-footer-link" onClick={() => setAboutOpen(true)}>
          About this profile
        </button>
        <Link className="hp-footer-link" to="/features">
          More from BaddieLink
        </Link>
      </nav>

      <p className="hp-footer-brand">
        <strong>BaddieLink</strong> · baddielink profile
      </p>

      <ProfileReportDialog profile={profile} open={reportOpen} onOpenChange={setReportOpen} />
      <ProfileAboutDialog profile={profile} open={aboutOpen} onOpenChange={setAboutOpen} />
    </footer>
  );
}