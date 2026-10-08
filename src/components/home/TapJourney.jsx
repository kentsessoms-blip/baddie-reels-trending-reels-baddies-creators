import React from "react";
import { Image } from "@/components/ui/image";

const steps = ["Tap your card", "Profile opens", "Make the connection"];

export default function TapJourney() {
  return <section className="bt-tap-journey" id="features">
    <div className="bt-tap-copy"><p className="bt-kicker">THE MOMENT THAT MATTERS</p><h2>One tap.<br /><span>Your whole vibe.</span></h2><p>Share your socials, content, shop, booking, payments, and more without handing over your phone.</p><ol>{steps.map((step, index) => <li key={step}><b>0{index + 1}</b>{step}</li>)}</ol></div>
    <div className="bt-tap-visual"><Image src="https://media.base44.com/images/public/whatsapp/6a55b9e7ca2863b45c4f7bdf/your_agent/6a55b9e7ca2863b45c4f7be0/1812bd50f_whatsapp_image_1091160999984402.jpg" alt="BaddieLink collage of models, influencers, creators, entrepreneurs, artists, stylists, campus baddies, nightlife, everyday baddies, fitness, travel and lifestyle around the BaddieLink wordmark" originWidth={1024} originHeight={682} fittingType="fill" className="bt-tap-photo" /><span className="bt-tap-pulse" /></div>
  </section>;
}