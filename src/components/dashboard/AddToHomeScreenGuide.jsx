import React, { useState } from 'react';
import { Smartphone, Share, Plus, MoreVertical, ChevronDown } from 'lucide-react';

// Add-to-Home-Screen guidance. The installed shortcut opens your QR full screen,
// so a member can show their card in two taps without opening a browser.
const IPHONE = ['Open this page in Safari', 'Tap the Share button (the square with an arrow)', 'Scroll down and tap "Add to Home Screen"', 'Tap "Add" — the shortcut opens your QR full screen'];
const ANDROID = ['Open this page in Chrome', 'Tap the menu (three dots, top right)', 'Tap "Add to Home screen" or "Install app"', 'Confirm — the shortcut opens your QR full screen'];

export default function AddToHomeScreenGuide() {
  const [open, setOpen] = useState(false);
  const isIos = typeof navigator !== 'undefined' && /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const steps = isIos ? IPHONE : ANDROID;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Smartphone className="w-5 h-5 text-fuchsia-400" />
        <h3 className="font-semibold">Add My Tap to your Home Screen</h3>
      </div>
      <p className="text-sm text-white/60">Install it once and your QR opens full screen with a single tap — ready to show at the door, at the register, or on a shoot.</p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 min-h-[44px] rounded-xl border border-white/15 px-4 text-sm font-medium hover:bg-white/10"
      >
        {isIos ? <Share className="w-4 h-4" /> : <MoreVertical className="w-4 h-4" />}
        {isIos ? 'Show me on iPhone' : 'Show me on Android'}
        <ChevronDown className={`w-4 h-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ol className="space-y-2 text-sm text-white/70 list-none">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-2.5">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-fuchsia-500/20 text-[11px] font-bold text-fuchsia-300">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
      <p className="flex items-start gap-1.5 text-[11px] text-white/40"><Plus className="w-3.5 h-3.5 mt-0.5 shrink-0" /> Home-screen shortcuts are created by your browser, so the wording may differ slightly on older phones.</p>
    </div>
  );
}