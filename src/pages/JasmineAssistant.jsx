import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, MessageCircle, Nfc, LifeBuoy, UserPen, CreditCard, Share2, QrCode, Check, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { Image } from '@/components/ui/image';
import PublicProfileQr from '@/components/PublicProfileQr';
import JasmineVoiceChat from '@/components/jasmine/JasmineVoiceChat';
import JasmineLayers from '@/components/jasmine/JasmineLayers';
import MobileNav from '@/components/nav/MobileNav';

// Official Jasmine Baddie AI assistant landing page.
// Scoped to the baddietap organization's /jasmine route only.
// Reuses the existing Josyln AI chat backend — no duplicate chatbot or account.
const JASMINE_URL = 'https://baddielink.me/jasmine';

const STARTERS = [
  { label: 'Help with my profile', icon: UserPen, message: 'Can you help me set up and improve my BaddieLink profile?' },
  { label: 'Activate my card', icon: Nfc, to: '/register-card' },
  { label: 'Help with my account', icon: CreditCard, message: 'I need help with my BaddieLink account.' },
  { label: 'Write my bio', icon: Sparkles, message: 'Can you draft a bio for my BaddieLink profile?' },
];

const HELP_CARDS = [
  { icon: UserPen, title: 'Profile setup', body: 'Build and polish your BaddieLink profile, links, and theme.', to: '/dashboard', cta: 'Open dashboard' },
  { icon: Nfc, title: 'BaddieTap card', body: 'Activate your preprogrammed NFC card or manage an existing one.', to: '/register-card', cta: 'Activate card' },
  { icon: LifeBuoy, title: 'Account & support', body: 'Billing, login, and account questions reviewed by a real person.', to: '/help', cta: 'Get support' },
];

export default function JasmineAssistant() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  // noindex — official AI assistant page, not a searchable creator profile
  useEffect(() => {
    let robots = document.querySelector("meta[name='robots']");
    if (!robots) { robots = document.createElement('meta'); robots.setAttribute('name', 'robots'); document.head.appendChild(robots); }
    const prev = robots.getAttribute('content');
    robots.setAttribute('content', 'noindex,nofollow,noarchive');
    const prevTitle = document.title;
    document.title = 'Jasmine · Baddie AI Assistant';
    let canonical = document.querySelector("link[rel='canonical']");
    let createdCanonical = false;
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; canonical.href = JASMINE_URL; document.head.appendChild(canonical); createdCanonical = true; }
    return () => { robots.setAttribute('content', prev || 'index,follow'); document.title = prevTitle; if (createdCanonical) canonical.remove(); };
  }, []);

  const askJasmine = (message) => {
    window.dispatchEvent(new CustomEvent('open-josyln', message ? { detail: { message } } : undefined));
  };

  const shareProfile = async () => {
    const shareData = { title: 'Jasmine · Baddie AI Assistant', text: 'Get help with your BaddieLink profile, card, and account from Jasmine.', url: JASMINE_URL };
    if (navigator.share) {
      try { await navigator.share(shareData); return; } catch { /* user cancelled */ }
    }
    try { await navigator.clipboard.writeText(JASMINE_URL); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
  };

  return (
    <div className="min-h-screen bg-[#07070b] text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
      {/* Compact header */}
      <header className="sticky top-0 z-20 border-b border-white/5 bg-[#07070b]/85 backdrop-blur">
        <div className="max-w-md mx-auto px-5 h-14 flex items-center justify-between">
          <Link to="/" className="text-lg font-semibold tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
            BaddieLink<sup className="ml-0.5 text-[7px] text-fuchsia-400">™</sup>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/" className="inline-flex items-center gap-1 text-xs text-white/50 hover:text-white transition focus:outline-none focus-visible:underline">
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </Link>
            <MobileNav />
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-5 pt-6 pb-20">
        {/* Hero — compact, above fold */}
        <section className="flex flex-col items-center text-center">
          {/* Owner-supplied static portrait, used only on this official assistant page. */}
          <Image
            src="https://base44.app/api/apps/6ab041b4a106539f0880807e/files/mp/public/6ab041b4a106539f0880807e/5ae87830f_jasmine-owner-portrait.jpg"
            alt="Jasmine, BaddieLink AI assistant persona"
            width={128}
            height={128}
            originWidth={720}
            originHeight={720}
            fittingType="fit"
            className="w-32 h-32 shrink-0 rounded-full overflow-hidden border-2 border-africa-pink object-contain"
          />

          <h1 className="mt-4 text-2xl font-bold tracking-tight">Jasmine</h1>
          <p className="text-sm text-white/50 font-medium">@jasmine</p>

          {/* Honest AI label — not a verified identity badge */}
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide text-fuchsia-300 bg-fuchsia-500/10 border border-fuchsia-500/25">
            <Sparkles className="w-3 h-3" /> Baddie AI Assistant
          </span>

          <h2 className="mt-5 text-[22px] leading-tight font-bold tracking-tight">Your Baddie AI assistant.</h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-white/65 max-w-[20rem]">
            Get help with your BaddieLink profile, BaddieTap card, and account. Jasmine is an AI assistant, not a person.
          </p>

          {/* Primary CTA — opens existing Josyln chat */}
          <button
            onClick={() => askJasmine()}
            className="mt-5 w-full flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-bold text-white transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07070b]"
            style={{ background: 'linear-gradient(135deg, #ec4899, #be185d)', boxShadow: '0 8px 28px rgba(236,72,153,0.45)' }}
          >
            <MessageCircle className="w-5 h-5" /> Ask Jasmine
          </button>

          {/* Share + QR — preserves share/QR compatibility */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 w-full">
            <button
              onClick={shareProfile}
              className="flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white bg-white/[0.06] border border-white/10 transition hover:bg-white/[0.1] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
            >
              {copied ? <Check className="w-4 h-4 text-fuchsia-400" /> : <Share2 className="w-4 h-4" />}
              {copied ? 'Copied' : 'Share'}
            </button>
            <button
              onClick={() => setQrOpen(true)}
              aria-label="Show profile QR code"
              className="flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white bg-white/[0.06] border border-white/10 transition hover:bg-white/[0.1] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
            >
              <QrCode className="w-4 h-4" /> QR
            </button>
          </div>
        </section>

        <JasmineVoiceChat user={user} />

        <JasmineLayers />

        {/* Starter actions */}
        <section className="mt-8" aria-label="Quick start">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">Start a conversation</p>
          <div className="grid grid-cols-2 gap-2.5">
            {STARTERS.map((s) => {
              const Icon = s.icon;
              if (s.to) {
                return (
                  <Link
                    key={s.label}
                    to={s.to}
                    className="flex flex-col items-start gap-2 rounded-2xl p-3.5 bg-white/[0.04] border border-white/10 transition hover:bg-white/[0.08] hover:border-fuchsia-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
                  >
                    <span className="w-8 h-8 rounded-lg grid place-items-center bg-fuchsia-500/15 text-fuchsia-400"><Icon className="w-4 h-4" /></span>
                    <span className="text-[13px] font-semibold leading-tight">{s.label}</span>
                  </Link>
                );
              }
              return (
                <button
                  key={s.label}
                  onClick={() => askJasmine(s.message)}
                  className="flex flex-col items-start gap-2 rounded-2xl p-3.5 bg-white/[0.04] border border-white/10 text-left transition hover:bg-white/[0.08] hover:border-fuchsia-500/30 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
                >
                  <span className="w-8 h-8 rounded-lg grid place-items-center bg-fuchsia-500/15 text-fuchsia-400"><Icon className="w-4 h-4" /></span>
                  <span className="text-[13px] font-semibold leading-tight">{s.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Secondary actions — verified existing routes */}
        <section className="mt-5 grid grid-cols-2 gap-2.5">
          <Link
            to="/register-card"
            className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white bg-white/[0.06] border border-white/12 transition hover:bg-white/[0.1] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          >
            <Nfc className="w-4 h-4 text-fuchsia-400" /> Activate My Card
          </Link>
          <Link
            to="/help"
            className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white bg-white/[0.06] border border-white/12 transition hover:bg-white/[0.1] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
          >
            <LifeBuoy className="w-4 h-4 text-fuchsia-400" /> Get Support
          </Link>
        </section>

        {/* How Jasmine can help — replaces social/tips/booking/music/metrics */}
        <section className="mt-9" aria-label="How Jasmine can help">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">How Jasmine can help</p>
          <div className="space-y-2.5">
            {HELP_CARDS.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.title}
                  to={c.to}
                  className="flex items-start gap-3.5 rounded-2xl p-4 bg-white/[0.04] border border-white/10 transition hover:bg-white/[0.07] hover:border-fuchsia-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
                >
                  <span className="shrink-0 w-10 h-10 rounded-xl grid place-items-center bg-fuchsia-500/15 text-fuchsia-400"><Icon className="w-5 h-5" /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-semibold">{c.title}</span>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-white/55">{c.body}</span>
                    <span className="mt-1.5 inline-block text-[12px] font-semibold text-fuchsia-400">{c.cta} →</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Honest AI disclosure */}
        <section className="mt-7 rounded-2xl p-4 bg-white/[0.03] border border-white/8">
          <p className="flex items-start gap-2 text-[12px] leading-relaxed text-white/55">
            <AlertCircle className="w-4 h-4 shrink-0 text-fuchsia-400/70 mt-0.5" />
            <span>
              Jasmine provides general guidance and drafts. Suggestions need your approval before anything is saved. For account changes a real person can't make through chat, use <Link to="/help" className="text-fuchsia-400 font-semibold hover:underline focus:outline-none focus-visible:underline">support</Link>. {user ? '' : 'Sign in for help tied to your account.'}
            </span>
          </p>
        </section>

        {/* Footer */}
        <div className="mt-10 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-white/35 hover:text-white/60 transition focus:outline-none focus-visible:underline">
            <span className="font-bold tracking-tight">BaddieLink</span> · get yours
          </Link>
          <p className="mt-2 text-[10px] text-white/25 tracking-wide">Jasmine is an AI assistant powered by BaddieLink. Not a real person.</p>
        </div>
      </main>

      <PublicProfileQr open={qrOpen} onClose={() => setQrOpen(false)} url={JASMINE_URL} displayName="Jasmine" />
    </div>
  );
}