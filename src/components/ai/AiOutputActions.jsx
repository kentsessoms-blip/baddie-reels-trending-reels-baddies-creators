import React from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check, Trash2, Loader2, ShieldCheck } from 'lucide-react';

// The approval gate. Every AI output ends here: nothing is applied to a profile,
// sent, posted or booked until the member presses Approve, and Discard throws the
// draft away. This component is the only place those two verbs exist.
export default function AiOutputActions({
  onApprove,
  onDiscard,
  onCopy,
  approveLabel = 'Approve & apply',
  discardLabel = 'Discard',
  approved = false,
  busy = false,
  showApprove = true,
  note = 'Nothing changes on your profile, and nothing is sent or published, until you approve.',
}) {
  return (
    <div className="space-y-2 border-t border-white/10 pt-4">
      <div className="flex flex-wrap gap-2">
        {onCopy && (
          <Button variant="outline" onClick={onCopy} className="min-h-[44px] rounded-xl border-white/15 bg-transparent text-white hover:bg-white/10">
            <Copy className="w-4 h-4" /> Copy
          </Button>
        )}
        {showApprove && onApprove && (
          <Button onClick={onApprove} disabled={busy || approved} className="min-h-[44px] rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : approved ? <Check className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
            {approved ? 'Approved' : approveLabel}
          </Button>
        )}
        {onDiscard && (
          <Button variant="ghost" onClick={onDiscard} disabled={busy} className="min-h-[44px] rounded-xl text-white/50 hover:text-white">
            <Trash2 className="w-4 h-4" /> {discardLabel}
          </Button>
        )}
      </div>
      <p className="text-[11px] leading-relaxed text-white/40">{note}</p>
    </div>
  );
}