import React from "react";
import { Link } from "react-router-dom";
import { Download, Smartphone } from "lucide-react";

export default function DownloadApp() {
  return (
    <main className="min-h-screen bg-bl-ink px-5 py-16 text-bl-ivory sm:px-8">
      <section className="mx-auto max-w-xl text-center">
        <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-bl-pink text-bl-ink"><Smartphone size={28} /></div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-bl-pink">BaddieLink on your phone</p>
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Add the app to your home screen.</h1>
        <p className="mt-5 text-base leading-7 text-bl-ivory/70">Open BaddieLink in your mobile browser, then choose “Add to Home Screen” from the browser menu for fast, app-like access.</p>
        <div className="mt-10 grid gap-4 text-left sm:grid-cols-2">
          <article className="rounded-2xl border border-bl-ivory/10 bg-bl-panel p-5"><h2 className="font-bold">iPhone</h2><p className="mt-2 text-sm leading-6 text-bl-ivory/70">Tap Share in Safari, then select Add to Home Screen.</p></article>
          <article className="rounded-2xl border border-bl-ivory/10 bg-bl-panel p-5"><h2 className="font-bold">Android</h2><p className="mt-2 text-sm leading-6 text-bl-ivory/70">Open the browser menu, then select Install app or Add to Home Screen.</p></article>
        </div>
        <Link to="/" className="mt-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-bl-pink px-6 font-bold text-bl-ink"><Download size={18} />Back to BaddieLink</Link>
      </section>
    </main>
  );
}