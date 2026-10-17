import React from "react";
import { Eye, Video, Heart } from "lucide-react";

const STEPS = [
  { icon: Eye, title: "Watch and swipe", body: "Scroll through vertical videos from creators. Tap to play or pause, swipe to the next vibe." },
  { icon: Video, title: "Record or choose", body: "Capture a moment with your phone camera or pick a video from your library. Premium members can upload up to 3 minutes. Camera access depends on your browser and device." },
  { icon: Heart, title: "Connect", body: "Like, comment, follow, share and save videos. Every interaction runs through authorized backend logic — no fabricated metrics." },
];

export default function VibesWelcomeSteps() {
  return (
    <section className="vw-steps">
      <h2>How it works</h2>
      <div className="vw-steps-grid">
        {STEPS.map((step) => <article key={step.title}>
          <step.icon className="vw-step-icon" />
          <h3>{step.title}</h3>
          <p>{step.body}</p>
        </article>)}
      </div>
    </section>
  );
}