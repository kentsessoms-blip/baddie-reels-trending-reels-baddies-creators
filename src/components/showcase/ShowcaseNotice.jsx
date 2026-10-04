import React from 'react';
import { AlertTriangle, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Truthful states for every showcase surface. No placeholder people, no
// invented counts: if there is nothing to show we say so plainly.
export default function ShowcaseNotice({ status, note, error, onRetry, compact }) {
  if (status === 'loading') {
    return (
      <div className={`flex items-center justify-center gap-2 text-sm text-white/60 ${compact ? 'py-8' : 'py-14'}`} role="status" aria-live="polite">
        <Loader2 className="h-4 w-4 animate-spin text-[#ff27ad]" />
        Loading Baddies…
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={`mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] text-center ${compact ? 'px-5 py-7' : 'px-6 py-10'}`} role="alert">
        <AlertTriangle className="mx-auto h-6 w-6 text-[#ff9ada]" />
        <p className="mt-3 text-sm font-semibold text-white">We could not load this section.</p>
        <p className="mt-1.5 text-xs text-[#bdb2ba]">{error || 'Please try again in a moment.'}</p>
        {onRetry ? (
          <Button onClick={onRetry} variant="outline" size="sm" className="mt-4 rounded-full border-white/20 bg-transparent text-white hover:bg-white/10">
            Try again
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className={`mx-auto max-w-2xl rounded-2xl border border-dashed border-[#ff27ad]/30 bg-white/[0.02] text-center ${compact ? 'px-5 py-7' : 'px-6 py-12'}`}>
      <Sparkles className="mx-auto h-6 w-6 text-[#ff27ad]" />
      <p className="mt-3 text-sm font-semibold text-white">
        {note || 'No Baddies here yet.'}
      </p>
      <p className="mt-1.5 text-xs text-[#bdb2ba]">
        Cards appear here only for real members who are approved and have switched discovery on.
      </p>
    </div>
  );
}