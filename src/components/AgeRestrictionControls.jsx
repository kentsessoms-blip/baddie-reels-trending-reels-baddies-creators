import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ShieldAlert, ShieldCheck } from "lucide-react";

// Creator-facing 18+ age restriction settings.
// - Toggling marks the profile 18+; visitors must self-attest before any content.
// - "Require verified age" intentionally blocks self-attestation, so the profile
//   stays locked until a real age-verification provider is integrated. This is
//   the path to stronger assurance — a click is never silently treated as enough.
export default function AgeRestrictionControls({ form, set }) {
  const restricted = form.is_age_restricted;
  const requiresVerified = form.requires_verified_age;
  const status = form.age_restriction_status || "none";

  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label htmlFor="age-restricted" className="flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-rose-300" /> 18+ age-restricted profile
          </Label>
          <p className="mt-1 text-xs text-white/50 leading-relaxed">
            Mark this profile 18+. Visitors see an age screen before any content, links, photos, or contact details are shown. Enforced server-side.
          </p>
        </div>
        <Switch id="age-restricted" checked={!!restricted} onCheckedChange={(v) => set("is_age_restricted", v)} />
      </div>

      {restricted && (
        <>
          <div>
            <Label htmlFor="age-reason">Why is this profile 18+? (optional)</Label>
            <Textarea
              id="age-reason"
              value={form.age_restriction_reason || ""}
              onChange={(e) => set("age_restriction_reason", e.target.value.slice(0, 300))}
              rows={2}
              placeholder="e.g. links to adult-oriented content"
              className="bg-white/5 border-white/10 mt-1.5"
            />
            <p className="text-[11px] text-white/40 mt-1">{(form.age_restriction_reason || "").length}/300</p>
          </div>

          <div className="flex items-start justify-between gap-4 rounded-xl border border-amber-400/20 bg-amber-500/5 p-4">
            <div>
              <Label htmlFor="requires-verified-age" className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-300" /> Require verified age
              </Label>
              <p className="mt-1 text-xs text-white/50 leading-relaxed">
                Blocks the self-confirmation button so no one can enter by clicking. Use this for content that needs real age verification — the profile stays locked until a verified-age provider is connected. A click is never treated as sufficient.
              </p>
            </div>
            <Switch id="requires-verified-age" checked={!!requiresVerified} onCheckedChange={(v) => set("requires_verified_age", v)} />
          </div>

          {status !== "none" && (
            <p className="text-[11px] text-white/40">
              Admin review status: <span className="font-medium capitalize">{status.replace("_", " ")}</span>
            </p>
          )}
        </>
      )}
    </div>
  );
}