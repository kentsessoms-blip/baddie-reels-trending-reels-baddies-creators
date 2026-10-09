import React from "react";
import { Image } from "@/components/ui/image";

const creators = [
  { name: "Creator one", image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/ae39e61a6_generated_image.png" },
  { name: "Creator two", image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/0ab83b9ae_generated_image.png" },
  { name: "Creator three", image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/7bb042b58_generated_image.png" },
  { name: "Creator four", image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/978808d13_generated_image.png" },
  { name: "Creator five", image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/63c513e4c_generated_image.png" },
  { name: "Creator six", image: "https://media.base44.com/images/public/6ab041b4a106539f0880807e/b5108b31e_generated_image.png" },
];

export default function CreatorPhotoBand() {
  return (
    <section className="bt3-creators" aria-labelledby="creator-photos-heading">
      <div className="bt3-st">
        <h2 id="creator-photos-heading" className="bt3-h2">Made for <span>every creator.</span></h2>
      </div>
      <div className="bt3-creator-grid">
        {creators.map(({ name, image }) => <Image key={name} src={image} alt={`${name} holding a BaddieTap card`} fittingType="fill" focalPointX={0.5} focalPointY={0.35} />)}
      </div>
    </section>
  );
}