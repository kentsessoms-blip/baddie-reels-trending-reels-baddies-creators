import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CardEmailVerify({ cardCode, requiresSlip, onActivated }) {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [slip, setSlip] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (action) => {
    setBusy(true); setError('');
    try {
      const { data } = await base44.functions.invoke('activateCardByEmail', { action, card_code: cardCode, email, otp, slip_code: slip });
      if (action === 'send') { setSent(true); setOtp(''); }
      else onActivated({ ...data, verifiedEmail: email.trim().toLowerCase() });
    } catch (e) { setError(e.response?.data?.error || 'Unable to continue right now. Please try again.'); }
    finally { setBusy(false); }
  };
  return <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); submit(sent ? 'verify' : 'send'); }}>
    <p className="break-words text-base text-bl-ivory/80">{sent ? <>Enter the six-digit code sent to <strong>{email}</strong>. It expires in 10 minutes.</> : 'Enter your email to get a one-time activation code. No phone number needed.'}</p>
    {!sent ? <div className="space-y-2"><Label htmlFor="card-email">Email address</Label><Input id="card-email" type="email" autoComplete="email" className="h-12 border-bl-ivory/25" required maxLength={200} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      : <div className="space-y-2"><Label htmlFor="card-email-otp">Email activation code</Label><Input id="card-email-otp" inputMode="numeric" autoComplete="one-time-code" autoFocus className="h-12 border-bl-ivory/25 font-mono tracking-widest" required pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} /></div>}
    {requiresSlip && <div className="space-y-2"><Label htmlFor="card-slip">Private code from your slip</Label><Input id="card-slip" className="h-12 border-bl-ivory/25 font-mono uppercase" required maxLength={40} value={slip} onChange={(e) => setSlip(e.target.value)} /></div>}
    {error && <p role="alert" className="text-sm text-bl-ivory">{error} <Link to="/help" className="underline">Get help</Link></p>}
    <Button disabled={busy} type="submit" className="min-h-12 w-full rounded-xl bg-bl-pink text-bl-ink hover:bg-bl-pink/90">{busy && <Loader2 className="animate-spin" />}{sent ? 'Verify and activate' : 'Email me a code'}</Button>
    {sent && <div className="flex flex-wrap justify-between gap-2 text-sm text-bl-ivory/80">
      <button type="button" className="min-h-10 underline" disabled={busy} onClick={() => { setSent(false); setOtp(''); setError(''); }}>Change email</button>
      <button type="button" className="min-h-10 underline" disabled={busy} onClick={() => submit('send')}>Send another code</button>
    </div>}
  </form>;
}