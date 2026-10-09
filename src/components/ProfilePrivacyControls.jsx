import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const MODES = [
  ["public", "Public", "Anyone with your URL, NFC card, or QR code can view."],
  ["private", "Private", "Only approved signed-in viewers can open your page."],
  ["paused", "Pause Profile", "Hide the page without deleting your information."],
];

export default function ProfilePrivacyControls({ form, set }) {
  const isPublic = (form.visibility || "public") === "public" && !form.is_private;
  const canIndex = isPublic && !form.is_age_restricted && !form.requires_verified_age;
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
    <div className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
      <div>
        <Label htmlFor="allow-search-indexing">Allow search engines to index my page</Label>
        <p className="mt-1 text-xs text-white/50 leading-relaxed">
          {canIndex
            ? "When on, Google and other search engines may show your public BaddieLink page in search results. You can turn this off anytime."
            : "Only public, non-age-restricted profiles can be indexed. Set your profile to Public and turn off age restrictions to enable this."}
        </p>
      </div>
      <Switch id="allow-search-indexing" checked={!!form.allow_search_indexing && canIndex} disabled={!canIndex} onCheckedChange={(v) => set("allow_search_indexing", v)} />
    </div>
  </div>;
}