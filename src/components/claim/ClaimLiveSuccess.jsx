import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Nfc, Smartphone, Sparkles } from 'lucide-react';

// End of the claim wizard: the card is connected, then the two next steps —
// a physical card of their own, or the Premium AI suite.
export default function ClaimLiveSuccess({ username, alreadyActive }) {
  return (
    <div role="status" className="space-y-5">
      <div className="text-center space-y-2">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <p className="text-lg font-semibold">Your card is live — every tap opens this profile</p>
        <p className="text-sm text-white/60">
          {alreadyActive ? 'This card was already connected' : 'Connected'} to <span className="text-white">@{username}</span>. We updated the destination on our servers — the chip and QR themselves were never touched.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <a href={`/${username}`}><Button className="w-full min-h-[48px] rounded-xl">View my profile</Button></a>
        <Link to="/dashboard?tab=mytap"><Button variant="outline" className="w-full min-h-[48px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10"><Smartphone className="w-4 h-4" /> Set up My Tap (digital card)</Button></Link>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Make it even easier to share</p>
        <Link to="/order" className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-fuchsia-400/40">
          <Nfc className="w-5 h-5 text-fuchsia-400 shrink-0" />
          <span>
            <span className="block text-sm font-semibold">Get your own physical card</span>
            <span className="block text-xs text-white/50">Tap the card on any phone and your profile opens. No app, no typing.</span>
          </span>
        </Link>
        <Link to="/dashboard?tab=pro" className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-fuchsia-400/40">
          <Sparkles className="w-5 h-5 text-fuchsia-400 shrink-0" />
          <span>
            <span className="block text-sm font-semibold">Unlock Premium AI</span>
            <span className="block text-xs text-white/50">Your own AI assistant, AI bio and content writing, full analytics and premium themes.</span>
          </span>
        </Link>
      </div>
    </div>
  );
}