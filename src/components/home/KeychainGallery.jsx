import React from "react";
import { KEYCHAIN_DESIGNS } from "@/lib/keychainDesigns";
import { Image } from "@/components/ui/image";
import { Nfc, KeyRound } from "lucide-react";

// Keychain subsection rendered inside the Card Gallery, styled like the Luxe cards.
export default function KeychainGallery() {
  return (
    <div className="bc-keychains" id="keychains">
      <div className="bc-keychains-divider"><span>✦</span></div>
      <div className="bc-gallery-header">
        <p className="bc-section-kicker">THE BADDIE TAP KEYCHAIN</p>
        <h2>ON YOUR KEYS. <span>ALWAYS READY.</span></h2>
        <p>Same tap, same Baddie Profile — clipped to your keys so your vibe goes everywhere you do.</p>
      </div>

      <div className="bc-keychains-grid">
        {KEYCHAIN_DESIGNS.map((design) => (
          <article key={design.id} className="bc-keychain-card">
            <div className="bc-keychain-image">
              <Image src={design.image} alt={`BaddieLink ${design.label} NFC keychain`} fittingType="fill" className="w-full h-full" />
              <span className="bc-keychain-crown">♛</span>
            </div>
            <div className="bc-keychain-info">
              <div>
                <h3>{design.label}</h3>
                <p>{design.tagline}</p>
              </div>
              <div className="bc-keychain-tags">
                <span><Nfc className="w-3 h-3" /> NFC</span>
                <span><KeyRound className="w-3 h-3" /> Keyring</span>
              </div>
            </div>
            <div className="bc-keychain-foot">Coming soon</div>
          </article>
        ))}
      </div>
    </div>
  );
}