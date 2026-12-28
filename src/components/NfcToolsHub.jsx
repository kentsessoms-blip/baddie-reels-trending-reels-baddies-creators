import React from 'react';
import ProfileQrTools from '@/components/ProfileQrTools';
import DigitalTapPanel from '@/components/DigitalTapPanel';
import ContactSharingTools from '@/components/ContactSharingTools';
export default function NfcToolsHub({ profile, onUpgrade }) {
  return <div className="space-y-5"><section className="rounded-2xl border border-white/10 bg-white/5 p-5"><h2 className="font-serif text-xl font-bold">BaddieLink tools</h2><p className="mt-2 text-sm text-white/60">Each physical tag uses its own permanent code, not your username. To claim, program or manage a product, open My BaddieLinks.</p><a href="/dashboard?tab=card" className="mt-4 inline-block rounded-full bg-rose-500 px-5 py-2 text-sm font-semibold leading-snug text-white">Connect My Card or NFC Device</a></section><ProfileQrTools profile={profile} /><ContactSharingTools profile={profile} /><DigitalTapPanel profile={profile} onUpgrade={onUpgrade} /></div>;
}