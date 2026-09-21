import React from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const MODES = [
  ["public", "Public", "Anyone with your URL, NFC card, or QR code can view."],
  ["private", "Private", "Only approved signed-in viewers can open your page."],
  ["paused", "Pause Profile", "Hide the page without deleting your information."],
];

export default function ProfilePrivacyControls({ form, set }) {
  return <div className="space-y-3">
    <Label>Profile visibility</Label>
    <div className="grid sm:grid-cols-3 gap-2">
      {MODES.map(([value, label, description]) => <button type="button" key={value} onClick={() => set("visibility", value)} className={`p-3 rounded-xl border text-left ${form.visibility === value ? "border-fuchsia-400 bg-fuchsia-500/15" : "border-white/10 bg-white/5"}`}>
        <span className="block text-sm font-medium">{label}</span><span className="block mt-1 text-[11px] text-white/45">{description}</span>
      </button>)}
    </div>
    {form.visibility === "private" && <div>
      <Label>Approved viewer emails</Label>
      <Textarea value={(form.approved_emails || []).join(", ")} onChange={(e) => set("approved_emails", e.target.value.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean))} placeholder="friend@example.com, vip@example.com" rows={2} className="bg-white/5 border-white/10 mt-1.5" />
      <p className="mt-1 text-xs text-white/40">Approved viewers must sign in using one of these emails.</p>
    </div>}
  </div>;
}