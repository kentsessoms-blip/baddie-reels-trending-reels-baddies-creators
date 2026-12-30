import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Mail, MessageSquare, Loader2, Copy } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { cardShareMessage, smsShareHref } from "@/lib/cardShare";

// Send one card to its recipient: by email (the print-ready PDF plus the card's
// own activation link) or by text (opens this device's message composer with the
// link prefilled). Both start from the same card row in the admin console.
export default function CardShareActions({ card }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("email");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  const start = (next) => {
    setMode(next);
    setEmail(card.recipient_email || "");
    setOpen(true);
  };

  const send = async () => {
    if (!email.trim()) return;
    setSending(true);
    try {
      const { data } = await base44.functions.invoke("adminShareCard", {
        card_code: card.card_code,
        to_email: email.trim(),
      });
      toast({ title: `Card ${card.card_code} sent`, description: `${data.attachment} sent to ${data.to}` });
      setOpen(false);
    } catch (e) {
      toast({ title: e.response?.data?.error || "Unable to send that card", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(cardShareMessage(card));
      toast({ title: "Message copied" });
    } catch {
      toast({ title: "Copy the link from the box instead", variant: "destructive" });
    }
  };

  return (
    <>
      <div className="inline-flex items-center gap-3">
        <button onClick={() => start("email")} className="inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
          <Mail className="h-3.5 w-3.5" /> Email
        </button>
        <button onClick={() => start("text")} className="inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">
          <MessageSquare className="h-3.5 w-3.5" /> Text
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-[#0c0f14] border-white/10 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send card {card.card_code}</DialogTitle>
            <DialogDescription className="text-white/50">
              {card.member_name || card.username ? `For ${card.member_name || `@${card.username}`}.` : "This card has no member yet."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-2">
            {[["email", "Email"], ["text", "Text"]].map(([id, label]) => (
              <button key={id} onClick={() => setMode(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${mode === id ? "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30" : "text-white/50 border-white/10 hover:text-white"}`}>
                {label}
              </button>
            ))}
          </div>

          {mode === "email" ? (
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-white/40">Recipient email</label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="member@email.com" className="mt-1 bg-white/5 border-white/10" />
              </div>
              <p className="text-[11px] text-white/40">
                Sends the print-ready card as a PDF attachment with the card's own activation link. No activation code is included.
              </p>
              <DialogFooter>
                <Button onClick={send} disabled={sending || !email.trim()} className="bg-fuchsia-500 hover:bg-fuchsia-400 text-white">
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />} Send card
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-white/40">Message</label>
                <p className="mt-1 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-white/70 break-words">
                  {cardShareMessage(card)}
                </p>
              </div>
              <p className="text-[11px] text-white/40">
                Opens your own messaging app with this prefilled. You still send it from there.
              </p>
              <DialogFooter className="gap-2 sm:gap-2">
                <Button onClick={copyMessage} variant="outline" className="border-white/15 text-white hover:bg-white/5">
                  <Copy className="h-4 w-4" /> Copy
                </Button>
                <a href={smsShareHref(card, card.recipient_phone)}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-fuchsia-500 px-4 py-2 text-sm font-medium text-white hover:bg-fuchsia-400">
                  <MessageSquare className="h-4 w-4" /> Open messages
                </a>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}