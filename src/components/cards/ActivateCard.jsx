import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Loader2, Nfc } from 'lucide-react';
import PreassignedActivationForm from '@/components/cards/PreassignedActivationForm';
import SecretActivationForm from '@/components/cards/SecretActivationForm';
import ActivationSuccess from '@/components/cards/ActivationSuccess';

// "Activate your BaddieTap" screen reached from a card's permanent tap/QR link.
// mode: 'preassigned' (linked to an account at purchase) | 'secret' (fallback).
export default function ActivateCard({ code, mode }) {
  const { user, isLoadingAuth } = useAuth();
  const [profiles, setProfiles] = useState(null);
  const [done, setDone] = useState(null);
  const returnTo = encodeURIComponent(`/t/${code}`);

  useEffect(() => {
    if (!user) return;
    base44.entities.BaddieProfile.filter({ created_by_id: user.id }).then(setProfiles).catch(() => setProfiles([]));
  }, [user]);

  let body;
  if (done) body = <ActivationSuccess {...done} />;
  else if (isLoadingAuth || (user && profiles === null)) body = <div className="py-8 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>;
  else if (!user) body = (
    <div className="space-y-3">
      <p className="text-sm text-white/60">Sign in to the BaddieLink account you used to buy this card. Then choose the username it should open.</p>
      <Link to={`/login?returnTo=${returnTo}`}><Button className="w-full min-h-[48px] rounded-xl">Sign in</Button></Link>
      <Link to={`/register?returnTo=${returnTo}`}><Button variant="outline" className="w-full min-h-[48px] rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">Create account</Button></Link>
    </div>
  );
  else if (profiles.length === 0) body = (
    <div className="space-y-3">
      <p className="text-sm text-white/60">Create your BaddieLink profile first. We'll bring you back here.</p>
      <Link to={`/onboarding?returnTo=${returnTo}`}><Button className="w-full min-h-[48px] rounded-xl">Create my profile</Button></Link>
    </div>
  );
  else if (mode === 'secret') body = <SecretActivationForm cardCode={code} profiles={profiles} onActivated={setDone} />;
  else body = <PreassignedActivationForm cardCode={code} profiles={profiles} onActivated={setDone} />;

  return (
    <main className="min-h-screen bg-[#0b0b12] text-white px-5 py-10 grid place-items-center">
      <div className="w-full max-w-md space-y-5">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 space-y-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center mx-auto"><Nfc className="w-6 h-6" /></div>
            <h1 className="mt-4 text-2xl font-bold">Activate your BaddieTap</h1>
            <p className="mt-1 font-mono text-xs text-white/40">{code}</p>
          </div>
          {body}
        </div>
        <p className="text-center text-xs text-white/40"><Link to="/" className="underline">BaddieLink home</Link> · <Link to="/help" className="underline">Help</Link></p>
      </div>
    </main>
  );
}