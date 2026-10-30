import React from "react";
import { ArrowUpRight } from "lucide-react";

export default function VibesEditorialHeading({ onCreate }) {
  return <header className="vd-heading">
    <div>
      <p className="vd-eyebrow">BADDIEVIBES</p>
      <h1>Discover your<br /><em>next vibe.</em></h1>
      <span>Real creators. Fresh perspectives. Your world.</span>
    </div>
    <button type="button" className="vp-create-btn" onClick={onCreate}>
      Create a vibe <ArrowUpRight size={16} aria-hidden="true" />
    </button>
  </header>;
}