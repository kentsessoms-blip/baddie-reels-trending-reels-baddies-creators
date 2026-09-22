import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";

export default function ProductBand() {
  return <section className="bt-products" id="cards"><div className="bt-products-copy"><h2>TAKE YOUR<br /><span>BADDIETAP</span><br />EVERYWHERE</h2><p>Your physical NFC card and digital profile stay connected through one permanent tap link.</p><Link to="/order" className="bt-outline bt-large">Shop Baddie Tap Cards</Link></div><Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/d537fa2f2_generated_image.png" alt="Glossy black BaddieTap NFC card" fittingType="fill" focalPointX={0.68} className="bt-product-art" /></section>;
}