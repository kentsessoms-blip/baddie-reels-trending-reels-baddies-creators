import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Sparkles, User, KeyRound, CreditCard, Link2, Nfc, LifeBuoy } from 'lucide-react';
import SupportRequestForm from '@/components/support/SupportRequestForm';
import SupportTickets from '@/components/support/SupportTickets';
import MobileNav from '@/components/nav/MobileNav';

const TOPICS = [
  { icon: User, label: 'Account & Signup', to: '/register', desc: 'Create an account or finish onboarding.' },
  { icon: KeyRound, label: 'Password Reset', to: '/forgot-password', desc: 'Reset a forgotten password by email.' },
  { icon: CreditCard, label: 'Billing & Plans', to: '/dashboard?tab=pro', desc: 'Manage your plan, trial, and payment method.' },
  { icon: Link2, label: 'Profile & Links', to: '/dashboard?tab=profile', desc: 'Edit your profile, bio, and social links.' },
  { icon: Nfc, label: 'Card Activation', to: '/register-card', desc: 'Activate a BaddieTap card or NFC device.' },
];

export default function Help() {
  const { user, isLoadingAuth } = useAuth();
  const [refresh, setRefresh] = useState(0);
  return (
    <main className="min-h-screen bg-background px-5 py-10 pb-28 text-foreground">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link to={user ? '/dashboard' : '/'} className="text-sm underline">Back to {user ? 'dashboard' : 'home'}</Link>
          <MobileNav />
        </div>
        <header>
          <h1 className="text-3xl font-semibold">Help & Support</h1>
          <p className="mt-2 text-muted-foreground">Jasmine is our AI assistant for general guidance and drafts. For account problems that need a person, create a support ticket after signing in.</p>
        </header>

        <section className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-fuchsia-500" />
            <h2 className="font-semibold">Jasmine — AI Assistant</h2>
          </div>
          <p className="text-sm text-muted-foreground">Jasmine is an AI, not a person. Ask about profiles, links, cards, pricing, and privacy. Suggestions need your approval before anything is saved. Never share passwords or verification codes in chat.</p>
          <Button onClick={() => window.dispatchEvent(new CustomEvent('open-josyln'))}>Ask Jasmine ✨</Button>
          <p className="text-xs text-muted-foreground">General answers are available to everyone. Personal AI — where Jasmine answers questions about your profile to your visitors — is a Premium feature.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold">Help topics</h2>
          <div className="grid gap-2.5">
            {TOPICS.map((t) => {
              const Icon = t.icon;
              return (
                <Link key={t.label} to={t.to} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 hover:bg-muted/50 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="shrink-0 w-9 h-9 rounded-lg grid place-items-center bg-fuchsia-500/10 text-fuchsia-500"><Icon className="w-4 h-4" /></span>
                  <span>
                    <span className="block text-sm font-semibold">{t.label}</span>
                    <span className="block text-xs text-muted-foreground">{t.desc}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {isLoadingAuth ? <p role="status">Checking your account…</p> : user ? (
          <>
            <SupportRequestForm onCreated={() => setRefresh(n => n + 1)} />
            <SupportTickets userId={user.id} refresh={refresh} />
          </>
        ) : (
          <section className="rounded-xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-fuchsia-500" />
              <h2 className="font-semibold">Support tickets</h2>
            </div>
            <p className="text-sm text-muted-foreground">For a private account question or a support ticket, <Link className="underline" to="/login?returnTo=%2Fhelp">sign in</Link>.</p>
            <div className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground space-y-2">
              <p className="font-semibold text-foreground">Can't log in?</p>
              <p>Use <Link className="underline" to="/forgot-password">forgot password</Link> to reset it by email. If that doesn't work, support tickets require a signed-in account — there is no separate email or phone line. You can <Link className="underline" to="/register?returnTo=%2Fhelp">create a new account</Link> if needed, then open a ticket.</p>
            </div>
            <p className="text-xs text-muted-foreground">General help is available through Jasmine without an account.</p>
          </section>
        )}
      </div>
    </main>
  );
}