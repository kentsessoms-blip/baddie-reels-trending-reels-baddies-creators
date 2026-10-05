import React from "react";
import { Link } from "react-router-dom";
import { Link2, QrCode, Nfc } from "lucide-react";
import { Image } from "@/components/ui/image";

// Generated editorial artwork (not real members), used purely as atmosphere.
const SHARE_ART = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/1449768b7_generated_image.png";
const WAYS = [
  { Icon: Link2, title: "Link in bio", body: "Add baddielink.me/yourname to Instagram, TikTok or anywhere you post." },
  { Icon: QrCode, title: "QR code", body: "Every profile comes with a QR code to show on your phone or print." },
  { Icon: Nfc, title: "Tap (optional)", body: "Add a card, keychain or sticker. Tap support depends on the phone." },
];

export default function HomeShareWays() {
  return (
    <section id="share" className="px-4 py-4 sm:px-8 lg:py-8">
      <div className="mx-auto grid max-w-[1280px] overflow-hidden rounded-[36px] bg-bl-ivory text-bl-ink lg:grid-cols-12">
        <div className="relative aspect-[4/3] lg:col-span-5 lg:aspect-auto lg:min-h-[600px]">
          <Image src={SHARE_ART} alt="Editorial artwork of two people sharing profiles phone to phone" fittingType="fill" focalPointX={0.5} focalPointY={0.45} quality={80} className="absolute inset-0 h-full w-full" />
        </div>
        <div className="p-8 sm:p-12 lg:col-span-7 lg:p-16">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-bl-pink-deep">Share it your way</p>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-5xl">One profile.<br />Every way in.</h2>
          <ol className="mt-10">
            {WAYS.map(({ Icon, title, body }) => (
              <li key={title} className="group flex gap-5 border-t border-bl-ink/10 py-6 last:border-b">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-bl-ink text-bl-ivory transition-colors group-hover:bg-bl-pink group-hover:text-bl-ink"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <div><p className="text-lg font-bold">{title}</p><p className="mt-1 text-[15px] leading-relaxed text-bl-ink/70">{body}</p></div>
              </li>
            ))}
          </ol>
          <Link to="/register" className="mt-10 inline-flex min-h-[48px] items-center rounded-full bg-bl-ink px-7 text-sm font-bold text-bl-ivory transition-colors hover:bg-bl-pink hover:text-bl-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-bl-pink-deep focus-visible:ring-offset-2 focus-visible:ring-offset-bl-ivory">Start Free</Link>
        </div>
      </div>
    </section>
  );
}