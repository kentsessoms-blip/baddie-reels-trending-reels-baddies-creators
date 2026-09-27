import React from "react";
import { Instagram, Music2, Youtube } from "lucide-react";

export default function HomeFooter() {
  return <footer className="bt-footer" id="faq"><a href="/" className="bt-nav-wordmark">BaddieLink<sup>™</sup></a><nav aria-label="Footer"><a href="#features">How it works</a><a href="#cards">Products</a><a href="#identity">Features</a><a href="#verified">Verified</a><a href="/privacy-policy">Privacy Policy</a><a href="/terms-of-use">Terms of Use</a></nav><div className="bt-footer-social" aria-label="Social media"><Instagram /><Music2 /><Youtube /></div><p>TAP · CONNECT · FOLLOW · LEVEL UP</p></footer>;
}