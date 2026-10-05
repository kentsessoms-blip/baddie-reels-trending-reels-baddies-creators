import React from "react";
import { Link } from "react-router-dom";
import "@/components/home/bl-nav.css";

// Compact original BaddieLink wordmark: pink "b" mark + Baddie/Link type.
export default function BaddieLinkWordmark() {
  return (
    <Link to="/" className="bl-wordmark" aria-label="BaddieLink home">
      <span className="bl-wordmark-mark" aria-hidden="true">b</span>
      <span>Baddie<em>Link</em></span>
    </Link>
  );
}