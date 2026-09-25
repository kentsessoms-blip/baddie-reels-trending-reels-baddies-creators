import React from "react";
import { Image } from "@/components/ui/image";
import { Instagram, Music2, Youtube } from "lucide-react";

export default function HomeFooter() {
  return <footer className="bt-footer" id="faq"><Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="BaddieTap" fittingType="fit" className="bt-logo" /><nav aria-label="Footer"><a href="#features">How it works</a><a href="#cards">Products</a><a href="#identity">Features</a><a href="#verified">Verified</a><a href="/privacy-policy">Privacy Policy</a><a href="/terms-of-use">Terms of Use</a></nav><div className="bt-footer-social" aria-label="Social media"><Instagram /><Music2 /><Youtube /></div><p>TAP · CONNECT · FOLLOW · LEVEL UP</p></footer>;
}