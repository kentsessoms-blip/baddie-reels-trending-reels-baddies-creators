import React from "react";
import { Instagram, Music2, Youtube } from "lucide-react";

export default function HomeFooter() {
  return <footer className="bt-footer" id="faq"><a href="/" className="bt-nav-wordmark">BaddieLink<sup>™</sup></a><nav aria-label="Footer"><a href="/#profile">Profile</a><a href="/europe">Europe Edition 🇪🇺</a><a href="/africa">Africa Edition 🌍</a><a href="/asia">Asia Edition 🌏</a><a href="/south-america">South America Edition 🌎</a><a href="/florida">Florida Edition ☀️</a><a href="/#identity">Features</a><a href="/#verified">Verified</a></nav><div className="bt-footer-social" aria-label="Social media"><Instagram /><Music2 /><Youtube /></div><p>SHARE · CONNECT · FOLLOW · LEVEL UP</p><nav className="bt-footer-legal" aria-label="Legal"><a href="/privacy-policy">Privacy Policy</a><a href="/terms-of-use">Terms of Use</a></nav></footer>;
}