import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from "@/components/ui/alert-dialog";

export default function DeleteAccountSection({ onDeleted }) {
  const [step, setStep] = useState(0);
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const close = () => { if (!pending.current) { setStep(0); setConfirmation(""); setError(""); } };
  const remove = async () => {
    if (confirmation !== "DELETE" || pending.current) return;
    pending.current = true; setBusy(true); setError("");
    try {
      const { data } = await base44.functions.invoke("deleteMyAccount", { confirm: true, confirmation });
      if (!data?.deleted) throw new Error(data?.error || "Deletion was not completed.");
    } catch (e) {
      setError(e.response?.data?.error || e.message); pending.current = false; setBusy(false); return;
    }
    // Clear the profile's unsaved-change guard before leaving the deleted account.
    onDeleted?.();
    await new Promise(resolve => setTimeout(resolve, 0));
    await base44.auth.logout("/");
  };
  return <section className="space-y-3 rounded-xl border border-destructive/50 p-5" aria-labelledby="delete-account-heading">
    <h2 id="delete-account-heading" className="font-heading text-lg font-semibold">Delete Account</h2>
    <p className="text-sm opacity-75">Remove your account, profiles, links and in-app content. You will lose access to them. Tap products linked to your profile will stop working.</p>
    <p className="text-sm opacity-75">Deletion does not cancel payment subscriptions. <Link to="/dashboard?tab=pro" className="underline">Manage billing first</Link>. Financial, fulfillment and safety records may be retained; previously uploaded files and backups may remain in storage.</p>
    <Button type="button" variant="destructive" onClick={() => setStep(1)}>Delete Account</Button>
    <AlertDialog open={step > 0} onOpenChange={(open) => { if (!open) close(); }}>
      <AlertDialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
        <AlertDialogTitle>{step === 1 ? "Delete your BaddieLink account?" : "Final confirmation"}</AlertDialogTitle>
        <AlertDialogDescription>{step === 1 ? "Your profiles, links, messages and in-app content will be removed. Cancel any active subscription in Billing first. Administrator accounts are protected and must become regular member accounts before deletion." : "This deletes your account, not just your profile. Type DELETE to confirm. Financial and safety records, uploaded files and backups may be retained as described above."}</AlertDialogDescription>
        {step === 2 && <div className="space-y-2"><Label htmlFor="delete-account-confirmation">Type DELETE</Label><Input id="delete-account-confirmation" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} disabled={busy} autoComplete="off" autoCapitalize="characters" spellCheck={false} /></div>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <AlertDialogFooter><Button type="button" variant="outline" disabled={busy} onClick={close}>Keep my account</Button>{step === 1 ? <Button type="button" variant="destructive" onClick={() => setStep(2)}>Continue to final confirmation</Button> : <Button type="button" variant="destructive" disabled={busy || confirmation !== "DELETE"} onClick={remove}>{busy ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Deleting…</> : "Delete my account"}</Button>}</AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </section>;
}