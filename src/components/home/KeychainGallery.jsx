import React from "react";
import { KEYCHAIN_DESIGNS } from "@/lib/keychainDesigns";
import { Image } from "@/components/ui/image";
import { Nfc, KeyRound } from "lucide-react";

export default function KeychainGallery() {
  return (
    <section className="bc-gallery" id="keychains">
      <div className="bc-gallery-header">
        <p className="bc-section-kicker">THE BADDIE TAP KEYCHAIN</p>
        <h2>ON YOUR KEYS. <span>ALWAYS READY.</span></h2>
        <p>Same tap, same Baddie page — clipped to your keys so you never leave your vibe at home.</p>
      </div>

      <div className="bc-gallery-grid">
        {KEYCHAIN_DESIGNS.map((design) => (
          <div key={design.id} className="bc-gallery-card">
            <div className="bc-gallery-card-image">
              <Image src={design.image} alt={`BaddieTap ${design.label} NFC keychain`} fittingType="fill" className="w-full h-full" />
            </div>
            <div className="bc-gallery-card-info">
              <h3>{design.label}</h3>
              <p>{design.tagline}</p>
              <div className="bc-gallery-card-badges">
                <span className="bc-gallery-card-badge nfc"><Nfc className="w-2.5 h-2.5" /> NFC</span>
                <span className="bc-gallery-card-badge qr"><KeyRound className="w-2.5 h-2.5" /> Keyring</span>
              </div>
              <div className="bc-gallery-card-price"><span className="text-sm text-white/75">Coming soon</span></div>
              <span className="bc-gallery-card-btn is-disabled">Coming soon</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}