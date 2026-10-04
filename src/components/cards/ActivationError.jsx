import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

const SUPPORT_CODES = ['not_assigned', 'unverified', 'retired'];
const MY_CARDS_CODES = ['already_active', 'paused'];

// Inline error with the right recovery path for each server answer.
export default function ActivationError({ error }) {
  return (
    <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200 space-y-2">
      <p className="flex items-start gap-2"><AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error.message}</p>
      {SUPPORT_CODES.includes(error.code) && <Link to="/help" className="inline-block font-semibold underline">Contact support</Link>}
      {MY_CARDS_CODES.includes(error.code) && <Link to="/dashboard?tab=mycards" className="inline-block font-semibold underline">Open My Cards</Link>}
    </div>
  );
}