import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import CardShareActions from "@/components/admin/CardShareActions";
import { cardActivationUrl } from "@/lib/cardShare";

// One card's details, with the same send-by-email and share-by-text actions the
// Print Card page offers, so a card can be delivered from either place.
export default function CardDetailDialog({ card, open, onOpenChange }) {
  const fields = card
    ? [
        ["Card ID", card.card_code],
        ["Owner", card.assigned_username ? `@${card.assigned_username}` : "Unassigned"],
        ["Type", card.batch_type || "paid"],
        ["Status", card.status || "—"],
        ["Recipient email", card.recipient_email || "—"],
        ["Recipient phone", card.recipient_phone || "—"],
        ["Tap URL", cardActivationUrl(card)],
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#0c0f14] border-white/10 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{card?.card_code || "Card"}</DialogTitle>
          <DialogDescription className="text-white/50">Card details and delivery.</DialogDescription>
        </DialogHeader>

        <dl className="divide-y divide-white/5 text-sm">
          {fields.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4 py-2">
              <dt className="text-[11px] uppercase tracking-wider text-white/40">{label}</dt>
              <dd className="text-right text-xs text-white/80 break-all">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex items-center justify-between border-t border-white/10 pt-3">
          <p className="text-[11px] text-white/40">Send this card to its recipient</p>
          {card && <CardShareActions card={card} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}