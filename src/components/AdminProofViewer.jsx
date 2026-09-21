import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import CardProof from "@/components/CardProof";
import { getTemplateSpec, getModelId } from "@/lib/supplierTemplates";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Clock, Package, Cpu, FileImage, Hash } from "lucide-react";

// Admin view of an order's approved proof and production files.
export default function AdminProofViewer({ order, onClose }) {
  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!order?.design_id) {
        setLoading(false);
        return;
      }
      try {
        const d = await base44.entities.CardDesign.get(order.design_id);
        if (d?.design_data) {
          setDesign(JSON.parse(d.design_data));
        }
      } catch (e) {}
      setLoading(false);
    })();
  }, [order?.design_id]);

  const tierId = design?.tier || order?.tier || "classic-nfc";
  const spec = getTemplateSpec(tierId);
  const modelId = order?.printags_model_id || getModelId(tierId);

  return (
    <Dialog open={!!order} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0b0b12] border-white/10 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-fuchsia-400" />
            Approved Proof — {order?.order_number}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="py-12 text-center text-white/40">Loading proof…</div>
        ) : !design ? (
          <div className="py-12 text-center text-white/40">
            No design data found for this order.
            {order?.design_id && <p className="text-xs mt-2">Design ID: {order.design_id}</p>}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Approval status */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <InfoChip icon={ShieldCheck} label="Approval" value={order.approval_status || design.approval_status || "—"} />
              <InfoChip icon={Hash} label="Version" value={order.approved_version || "—"} mono />
              <InfoChip icon={Clock} label="Approved at" value={order.approved_at ? new Date(order.approved_at).toLocaleString() : "—"} />
              <InfoChip icon={Package} label="Material" value={spec?.material || "—"} />
              <InfoChip icon={Cpu} label="Supplier model" value={modelId || "—"} mono />
              <InfoChip icon={FileImage} label="Card code" value={order.card_code || "—"} mono />
            </div>

            {/* Proof */}
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <CardProof design={design} templateSpec={spec} showGuides />
            </div>

            {/* Production assets */}
            {(order.production_assets_front || order.production_assets_back) && (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <p className="text-xs uppercase tracking-widest text-white/40 mb-2">Production assets (stored on order)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {order.production_assets_front && (
                    <div>
                      <p className="text-[11px] font-semibold text-fuchsia-300 mb-1">Front</p>
                      <pre className="text-[10px] text-white/40 font-mono overflow-auto max-h-32 rounded bg-black/30 p-2">
                        {JSON.stringify(JSON.parse(order.production_assets_front), null, 1)}
                      </pre>
                    </div>
                  )}
                  {order.production_assets_back && (
                    <div>
                      <p className="text-[11px] font-semibold text-fuchsia-300 mb-1">Back</p>
                      <pre className="text-[10px] text-white/40 font-mono overflow-auto max-h-32 rounded bg-black/30 p-2">
                        {JSON.stringify(JSON.parse(order.production_assets_back), null, 1)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Fulfillment state */}
            {order.fulfillment_state && (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <span className="text-xs text-white/50">Fulfillment state</span>
                <Badge variant="outline" className="text-xs">{order.fulfillment_state}</Badge>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function InfoChip({ icon: Icon, label, value, mono }) {
  return (
    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/40 mb-1">
        <Icon className="w-3 h-3" /> {label}
      </div>
      <p className={`text-xs text-white/70 truncate ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}