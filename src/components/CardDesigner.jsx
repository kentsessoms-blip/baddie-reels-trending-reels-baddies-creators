import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { CARD_TEMPLATES, getTemplate, FONT_STACKS } from "@/lib/cardCatalog";
import { Loader2, Upload, User } from "lucide-react";

// Card designer for the single Baddie Tap Card. Customers pick ONE of eight
// artwork/color templates and personalize name/username/optional photo.
// No material, finish, tier, font, or color-customization choices — locked template.
export default function CardDesigner({ value, onChange }) {
  const d = value || {};
  const set = (patch) => onChange({ ...d, ...patch });
  const [uploading, setUploading] = useState(false);
  const tpl = getTemplate(d.template);

  const uploadPhoto = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set({ photo_url: file_url });
    } catch (e) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const pickTemplate = (id) => {
    const t = getTemplate(id);
    set({
      template: id,
      colors: { accent: t.accent, text: t.text, background: t.bg },
      font: t.font,
      photo_url: t.supportsPhoto ? d.photo_url : "",
    });
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-white/80 mb-1">
          <User className="w-4 h-4 text-fuchsia-400" /> Choose your artwork
        </h3>
        <p className="text-xs text-white/65 mb-3 leading-relaxed">
          All eight are the same PVC NFC card — artwork and color only. Same price, chip, and QR.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CARD_TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => pickTemplate(t.id)}
              className={`relative p-2 rounded-xl border text-left transition ${
                d.template === t.id ? "border-fuchsia-500 ring-2 ring-fuchsia-500/40" : "border-white/10 hover:border-white/25"
              }`}
            >
              <div className="h-12 rounded-lg mb-1.5 grid place-items-center" style={{ background: t.bg }}>
                <span className="font-black text-base" style={{ color: t.accent }}>B</span>
              </div>
              <p className="text-[10px] font-semibold leading-tight">{t.label}</p>
            </button>
          ))}
        </div>
        {tpl.printNote && <p className="text-[10px] text-amber-300/70 mt-2">{tpl.printNote}</p>}
      </div>

      <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="text-sm font-semibold text-white/80 mb-3">Your info</h3>
        <div className="space-y-3">
          <div>
            <Label className="text-xs text-white/60">Name on card</Label>
            <Input value={d.card_name || ""} onChange={(e) => set({ card_name: e.target.value })} placeholder="Jasmine" className="bg-white/5 border-white/10 mt-1" />
          </div>
          <div>
            <Label className="text-xs text-white/60">Username</Label>
            <div className="flex items-center mt-1">
              <span className="px-3 py-2 rounded-l-lg bg-white/5 border border-r-0 border-white/10 text-white/40 text-xs">baddie.cards/</span>
              <Input value={d.card_username || ""} onChange={(e) => set({ card_username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })} placeholder="jasmine" className="rounded-l-none bg-white/5 border-white/10" />
            </div>
          </div>
          <div>
            <Label className="text-xs text-white/60">Title / tagline (optional)</Label>
            <Input value={d.card_title || ""} onChange={(e) => set({ card_title: e.target.value })} placeholder="LA baddie • bookings open" className="bg-white/5 border-white/10 mt-1" />
          </div>
          {tpl.supportsPhoto && (
            <div>
              <Label className="text-xs text-white/60">Photo / logo (optional)</Label>
              <div className="flex items-center gap-3 mt-1">
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs hover:bg-white/10">
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />} Upload
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(e.target.files[0])} />
                </label>
                {d.photo_url && <img src={d.photo_url} alt="" className="w-9 h-9 rounded-full object-cover" />}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}