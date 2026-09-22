import React from "react";
import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";
import { Instagram, Music2, Youtube } from "lucide-react";

export default function HomeFooter() {
  return <footer className="bt-footer" id="faq"><Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/09f946f2b_baddiecard.png" alt="BaddieTap" fittingType="fit" className="bt-logo" /><nav><a href="#features">About</a><Link to="/dashboard">Contact</Link><a href="#faq">Terms</a><a href="#faq">Privacy</a><a href="#faq">Support</a></nav><div className="bt-footer-social"><Instagram /><Music2 /><Youtube /></div><p>TAP ♡ CONNECT ♡ FOLLOW ♡ LEVEL UP</p></footer>;
}