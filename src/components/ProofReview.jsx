import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import CardProof from "@/components/CardProof";
import { validateProof } from "@/lib/proofValidation";
import { getTemplateSpec } from "@/lib/supplierTemplates";
import { AlertTriangle, CheckCircle2, Eye, Edit3, Save, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";

// Review & Approve step: large accurate proof, quality warnings, approval gate.
export default function ProofReview({ design, isApproved, onApprove, onSaveDraft, onEditDesign, onContinue, saving }) {
  const [showGuides, setShowGuides] = useState(false);
  const [imgDimensions, setImgDimensions] = useState(null);
  const [imgChecking, setImgChecking] = useState(false);

  const tierId = design?.tier || "baddie-tap";
  const spec = getTemplateSpec(tierId);

  // Check uploaded image resolution
  useEffect(() => {
    if (!design?.photo_url) {
      setImgDimensions(null);
      return;
    }
    setImgChecking(true);
    const img = new Image();
    img.onload = () => {
      setImgDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      setImgChecking(false);
    };
    img.onerror = () => {
      setImgDimensions(null);
      setImgChecking(false);
    };
    img.src = design.photo_url;
  }, [design?.photo_url]);

  const { warnings, blockers } = validateProof(design, tierId, imgDimensions);
  const canApprove = blockers.length === 0;

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-gradient-to-br from-fuchsia-600/15 to-purple-700/5 border border-fuchsia-500/20">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Eye className="w-5 h-5 text-fuchsia-400" />
          Review your proof
        </h2>
        <p className="text-white/50 text-sm mt-1">
          This is exactly what we'll manufacture. Check both sides, zoom in, and approve before paying.
        </p>
      </div>

      {/* Proof */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
        <CardProof design={design} templateSpec={spec} showGuides={showGuides} />
      </div>

      {/* Guides toggle */}
      <div className="flex items-center justify-center gap-3">
        <label className="flex items-center gap-2 text-xs text-white/50 cursor-pointer">
          <Switch checked={showGuides} onCheckedChange={setShowGuides} />
          Show safe area & bleed guides
        </label>
      </div>

      {/* Quality warnings */}
      <div className="space-y-2">
        {imgChecking && (
          <div className="flex items-center gap-2 text-xs text-white/40 px-3">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking artwork resolution…
          </div>
        )}

        {blockers.map((b, i) => (
          <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/30">
            <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-300">{b.type.replace(/_/g, " ")}</p>
              <p className="text-xs text-red-300/70 mt-0.5">{b.msg}</p>
            </div>
          </div>
        ))}

        {warnings.map((w, i) => (
          <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-300">{w.type.replace(/_/g, " ")}</p>
              <p className="text-xs text-amber-300/70 mt-0.5">{w.msg}</p>
            </div>
          </div>
        ))}

        {blockers.length === 0 && warnings.length === 0 && !imgChecking && (
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <p className="text-sm text-emerald-300">Proof looks good — no quality issues detected.</p>
          </div>
        )}
      </div>

      {/* Approval status */}
      {isApproved ? (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <div>
            <p className="text-sm font-semibold text-emerald-300">Design approved</p>
            <p className="text-xs text-emerald-300/60">Your proof is locked. You can continue to checkout.</p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10">
          <ShieldCheck className="w-5 h-5 text-white/30" />
          <p className="text-xs text-white/50">You must approve your proof before checking out. Editing your design will require re-approval.</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2 pt-2">
        <Button variant="outline" onClick={onEditDesign} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
          <Edit3 className="w-4 h-4 mr-1" /> Edit design
        </Button>
        <Button variant="outline" onClick={onSaveDraft} disabled={saving} className="rounded-xl bg-transparent border-white/15 text-white hover:bg-white/10">
          {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} Save draft
        </Button>
        <Button
          onClick={onApprove}
          disabled={saving || !canApprove || isApproved}
          className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500 flex-1 basis-full sm:basis-auto min-w-[150px]"
        >
          {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <ShieldCheck className="w-4 h-4 mr-1" />}
          {isApproved ? "Approved" : "Approve design"}
        </Button>
      </div>

      <Button
        onClick={onContinue}
        disabled={!isApproved}
        className="w-full rounded-xl h-12 bg-gradient-to-r from-fuchsia-500 to-pink-500 disabled:opacity-40"
      >
        Continue to checkout <ArrowRight className="w-4 h-4 ml-1" />
      </Button>

      {!isApproved && (
        <p className="text-[11px] text-white/30 text-center">Checkout is locked until you approve your proof.</p>
      )}
    </div>
  );
}