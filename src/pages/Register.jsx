import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, Loader2, UserRound, CalendarDays } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import ReservedHandleNotice from "@/components/auth/ReservedHandleNotice";
import ResendVerificationButton from "@/components/auth/ResendVerificationButton";
import { passwordProblem } from "@/lib/passwordRules";
import { trackEvent } from "@/lib/track";
import MemberLocationFields from '@/components/profile/MemberLocationFields';
import { readClaimHandle, clearClaimHandle } from '@/lib/claimHandle';
import { safeReturnTo } from '@/lib/authReturnTo';
import MfaFlow from '@/components/MfaFlow';
import { MfaScreen } from '@/components/MfaParts';

const isAdult = (date) => { const dob = new Date(`${date}T00:00:00`); const today = new Date(); let age = today.getFullYear() - dob.getFullYear(); const month = today.getMonth() - dob.getMonth(); if (month < 0 || (month === 0 && today.getDate() < dob.getDate())) age--; return age >= 18; };

export default function Register({ activatedCard } = {}) {
  const navigate = useNavigate();
  const cardReturn = activatedCard?.returnTo || safeReturnTo('');
  const cardMatch = /^\/t\/([a-z0-9]{6,24})$/i.exec(cardReturn);
  const [challenge, setChallenge] = useState(null);
  const [requestedHandle] = useState(readClaimHandle);
  const [form, setForm] = useState({ firstName: "", lastName: "", username: activatedCard ? "" : requestedHandle || "", email: activatedCard?.email || "", password: "", confirmPassword: "", dob: "", agreed: false });
  const [location, setLocation] = useState({ country_code: '', state_code: '', city: '', location_visibility: 'private' });
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false); const [showOtp, setShowOtp] = useState(false); const [otpCode, setOtpCode] = useState("");
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  useEffect(() => { if (!base44.auth.hasToken?.()) return; (async () => { try { const me = await base44.auth.me(); if (!me) return; const profiles = await base44.entities.BaddieProfile.filter({ created_by_id: me.id }); if (profiles[0]) clearClaimHandle(); navigate(profiles[0] ? safeReturnTo('/dashboard') : `/onboarding?returnTo=${encodeURIComponent(safeReturnTo('/dashboard'))}`, { replace: true }); } catch {} })(); }, [navigate]);
  const handleSubmit = async (e) => { e.preventDefault(); setError(""); if (form.password !== form.confirmPassword) return setError("Passwords do not match."); const passwordIssue = passwordProblem(form.password, form.email); if (passwordIssue) return setError(passwordIssue); if (!isAdult(form.dob)) return setError("You must be at least 18 years old to join BaddieLink."); if (!form.agreed) return setError("Please agree to the Terms and Privacy Policy."); setLoading(true); try { await base44.auth.register({ email: form.email, password: form.password }); setShowOtp(true); } catch (err) { setError(err.message || "Registration failed"); } finally { setLoading(false); } };
  const onboardingReturn = `/onboarding?returnTo=${encodeURIComponent(safeReturnTo('/dashboard'))}`;
  const setupReturn = activatedCard ? `${cardReturn}?username=${encodeURIComponent(form.username.trim().toLowerCase())}` : cardReturn;
  const handleVerify = async () => { setError(""); setLoading(true); try { const result = await base44.auth.verifyOtp({ email: form.email, otpCode }); if (result?.mfa_required) { setChallenge(result); return; } if (!result?.access_token) throw new Error("Email verification did not return a session."); base44.auth.setToken(result.access_token); await base44.auth.updateMe({ first_name: form.firstName.trim(), last_name: form.lastName.trim(), date_of_birth: form.dob }); if (location.country_code) await base44.functions.invoke('saveMemberLocation', { location }); await base44.functions.invoke("getOrCreateMemberIdentity", {}).catch(() => {}); trackEvent("registration_completed"); if (cardMatch) {
    try {
      const { data } = await base44.functions.invoke('activateCardByEmail', { action: 'attach', card_code: cardMatch[1] });
      if (activatedCard && data?.attached && !data.profile_url) {
        const username = form.username.trim().toLowerCase();
        const { data: created } = await base44.functions.invoke('createProfile', { username, display_name: username });
        if (created?.profile?.id) await base44.functions.invoke('activateCardByContact', { card_code: cardMatch[1], profile_id: created.profile.id });
      }
    } catch {
      // The authenticated card screen can resume attachment or profile setup.
    }
  } else {
    try {
      const username = form.username.trim().toLowerCase();
      const display_name = [form.firstName.trim(), form.lastName.trim()].filter(Boolean).join(' ') || username;
      const { data } = await base44.functions.invoke('createProfile', { username, display_name });
      if (!data?.profile?.id) throw new Error('Profile setup incomplete');
      clearClaimHandle();
      window.location.href = `${onboardingReturn}&extras=1`;
      return;
    } catch {
      // The verified account remains signed in and can select another username.
      window.location.href = `${onboardingReturn}&handle=${encodeURIComponent(form.username.trim().toLowerCase())}`;
      return;
    }
  } window.location.href = setupReturn; } catch (err) { setError(err.message || "Invalid verification code"); } finally { setLoading(false); } };
  if (challenge) return <MfaScreen><MfaFlow challenge={challenge} returnTo={cardMatch ? setupReturn : `${onboardingReturn}&handle=${encodeURIComponent(form.username.trim().toLowerCase())}`} /></MfaScreen>;
  
  if (showOtp) return <AuthLayout icon={Mail} title="Verify your email" subtitle={activatedCard ? `Enter the new account verification code sent to ${form.email}. This is not your card activation code.` : `We sent a code to ${form.email}`}><div className="space-y-5">{error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}<div className="flex justify-center"><InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code"><InputOTPGroup>{[0,1,2,3,4,5].map((index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP></div><Button className="h-12 w-full" onClick={handleVerify} disabled={loading || otpCode.length < 6}>{loading ? <><Loader2 className="mr-2 animate-spin" />Verifying...</> : "Verify and continue"}</Button><ResendVerificationButton email={form.email} onError={setError} /></div></AuthLayout>;
  return <AuthLayout icon={UserPlus} title={activatedCard ? 'Create your username and password' : 'Create your BaddieLink'} subtitle={activatedCard ? 'Your card is active. Use your verified email to set up sign-in.' : 'Choose a username and verify your email. Your profile is created for you.'} footer={<>Already have an account? <Link to={cardReturn ? `/login?returnTo=${encodeURIComponent(cardReturn)}` : '/login'} className="font-medium text-primary hover:underline">Log in</Link></>}><form onSubmit={handleSubmit} className="space-y-4">{!activatedCard && <ReservedHandleNotice />}<div className="space-y-2"><Label htmlFor="card-username">Create a username</Label><Input id="card-username" autoComplete="username" value={form.username} onChange={(e) => set('username', e.target.value)} pattern="[A-Za-z0-9_]+" minLength={2} maxLength={30} required /></div>{requestedHandle && <p className="text-sm text-muted-foreground" role="status">Requested username: <strong>@{requestedHandle}</strong>. Confirm availability after email verification.</p>}{error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}<div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="first">First name{!activatedCard && ' (optional)'}</Label><Input id="first" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="given-name" required={!!activatedCard} /></div><div className="space-y-2"><Label htmlFor="last">Last name{!activatedCard && ' (optional)'}</Label><Input id="last" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="family-name" required={!!activatedCard} /></div></div><div className="space-y-2"><Label htmlFor="email">Email</Label><div className="relative"><Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="email" type="email" readOnly={Boolean(activatedCard)} value={form.email} onChange={(e) => set("email", e.target.value)} className="h-12 pl-10" autoComplete="email" required /></div></div><div className="space-y-2"><Label htmlFor="dob">Date of birth</Label><div className="relative"><CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="dob" type="date" max={new Date().toISOString().split("T")[0]} value={form.dob} onChange={(e) => set("dob", e.target.value)} className="h-12 pl-10" required /></div></div><div className="space-y-2"><Label htmlFor="password">{activatedCard ? 'Create an account password' : 'Password'}</Label><div className="relative"><Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="password" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} className="h-12 pl-10" autoComplete="new-password" required /></div></div><div className="space-y-2"><Label htmlFor="confirm">Confirm password</Label><Input id="confirm" type="password" value={form.confirmPassword} onChange={(e) => set("confirmPassword", e.target.value)} className="h-12" autoComplete="new-password" required /></div>{activatedCard && <MemberLocationFields value={location} onChange={setLocation} disabled={loading} />}<label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-muted-foreground"><input type="checkbox" checked={form.agreed} onChange={(e) => set("agreed", e.target.checked)} className="mt-1" />I agree to the Terms of Service and Privacy Policy.</label><Button type="submit" className="h-12 w-full" disabled={loading}>{loading ? <><Loader2 className="mr-2 animate-spin" />Creating account...</> : <><UserRound className="mr-2 h-4 w-4" />Create free account</>}</Button>{activatedCard && <Link to="/" className="block text-center text-sm underline">Do this later</Link>}</form></AuthLayout>;
}