import React from "react";
import { Image } from "@/components/ui/image";
import VibesPhoneMock from "./VibesPhoneMock";

const DJ_DECKS = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/b86e2b83f_generated_image.png";
const ROOFTOP_CREATOR = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/a44f30386_generated_image.png";
const LIFESTYLE_YOGA = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/1dd750358_generated_image.png";
const DEMO_1 = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/fe707eccb_generated_ca8a608b.jpg";
const DEMO_2 = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/346f35dde_generated_8329c5c7.jpg";

const PORTRAITS = [ROOFTOP_CREATOR, LIFESTYLE_YOGA, DEMO_1, DEMO_2];

export default function VibesWelcomePreviewStrip() {
  return (
    <section className="vw-preview-section">
      <h2>Inside Baddie Reels</h2>
      <p className="vw-preview-label">Interface preview — demo artwork</p>
      <div className="vw-preview-layout">
        <VibesPhoneMock image={DJ_DECKS} label="Interface preview" />
        <div className="vw-preview-grid">
          {PORTRAITS.map((img, i) => (
            <div key={i} className="vw-preview-card">
              <Image src={img} alt="Baddie Reels demo artwork" fittingType="fill" className="vw-preview-img" />
              <div className="vw-preview-shade" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}