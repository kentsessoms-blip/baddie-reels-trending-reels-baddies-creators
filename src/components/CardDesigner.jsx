import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { CARD_TEMPLATES, CARD_TIERS, getTemplate, FONT_STACKS } from "@/lib/cardCatalog";
import { SERVICE_CATALOG, servicesByCategory, CATEGORY_LABELS } from "@/lib/baddieServices";
import { Loader2, Upload, Palette, Type, Layout, Nfc, QrCode } from "lucide-react";

const FONTS = [
  { id: "poppins", label: "Poppins" },
  { id: "montserrat", label: "Montserrat" },
  { id: "playfair", label: "Playfair" },
  { id: "inter", label: "Inter" },
  { id: "dmserif", label: "DM Serif" },
  { id: "system", label: "System" },
];

function Section({ icon: Icon, title, children }) {
  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-white/80 mb-3">
        <Icon className="w-4 h-4 text-fuchsia-400" /> {title}
      </h3>
      {children}
    </div>
  );
}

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
    set({ template: id, colors: { ...d.colors, background: t.bg, accent: t.accent, text: t.text }, font: d.font || t.font });
  };

  const pickTier = (id) => {
    const tier = CARD_TIERS.find((t) => t.id === id);
    set({ tier: id, card_type: tier.card_type, back: { ...d.back, showQR: tier.card_type === "qr" } });
  };

  const setColor = (key, val) => set({ colors: { ...d.colors, [key]: val } });

  const toggleIcon = (key) => {
    const icons = d.icons || [];
    set({ icons: icons.includes(key) ? icons.filter((k) => k !== key) : [...icons, key] });
  };

  const socials = servicesByCategory().social || [];

  return (
    <div className="space-y-4">
      <Section icon={Layout} title="1. Choose your card">
        <p className="text-xs text-white/50 mb-2">Design</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {CARD_TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => pickTemplate(t.id)}
              className={`relative p-2.5 rounded-xl border text-left transition ${
                d.template === t.id ? "border-fuchsia-500 ring-2 ring-fuchsia-500/40" : "border-white/10 hover:border-white/25"
              }`}
            >
              <div className="h-14 rounded-lg mb-1.5 grid place-items-center" style={{ background: t.bg }}>
                <span className="font-black text-lg" style={{ color: t.accent }}>B</span>
              </div>
              <p className="text-[11px] font-semibold leading-tight">{t.label}</p>
            </button>
          ))}
        </div>

        <p className="text-xs text-white/50 mt-4 mb-2">Type & finish</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {CARD_TIERS.map((t) => (
            <button
              key={t.id}
              onClick={() => pickTier(t.id)}
              className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition ${
                d.tier === t.id ? "border-fuchsia-500 bg-fuchsia-500/10" : "border-white/10 hover:border-white/25"
              }`}
            >
              <span className="w-8 h-8 rounded-lg grid place-items-center bg-white/5">
                {t.card_type === "nfc" ? <Nfc className="w-4 h-4 text-fuchsia-400" /> : <QrCode className="w-4 h-4 text-cyan-400" />}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold">{t.label}</p>
                <p className="text-[10px] text-white/40 truncate">{t.desc}</p>
              </div>
              <span className="text-xs font-bold text-fuchsia-300">${(t.price / 100).toFixed(0)}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section icon={Layout} title="2. Your info">
        <div className="space-y-3">
          <div>
            <Label className="text-xs text-white/60">Name on card</Label>
            <Input value={d.card_name || ""} onChange={(e) => set({ card_name: e.target.value })} placeholder="Jasmine" className="bg-white/5 border-white/10 mt-1" />
          </div>
          <div>
            <Label className="text-xs text-white/60">Username</Label>
            <div className="flex items-center mt-1">
              <span className="px-3 py-2 rounded-l-lg bg-white/5 border border-r-0 border-white/10 text-white/40 text-xs">baddie.cards/u/</span>
              <Input value={d.card_username || ""} onChange={(e) => set({ card_username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })} placeholder="jasmine" className="rounded-l-none bg-white/5 border-white/10" />
            </div>
          </div>
          <div>
            <Label className="text-xs text-white/60">Title / tagline (optional)</Label>
            <Input value={d.card_title || ""} onChange={(e) => set({ card_title: e.target.value })} placeholder="LA baddie • bookings open" className="bg-white/5 border-white/10 mt-1" />
          </div>
          <div>
            <Label className="text-xs text-white/60">Photo / logo</Label>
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
        </div>
      </Section>

      <Section icon={Palette} title="3. Colors">
        <div className="grid grid-cols-3 gap-3">
          {[
            { key: "accent", label: "Accent" },
            { key: "text", label: "Text" },
            { key: "background", label: "Background" },
          ].map((c) => (
            <div key={c.key}>
              <Label className="text-[10px] text-white/50">{c.label}</Label>
              <input
                type="color"
                value={d.colors?.[c.key] || "#000000"}
                onChange={(e) => setColor(c.key, e.target.value)}
                className="w-full h-9 mt-1 rounded-lg bg-transparent border border-white/10 cursor-pointer"
              />
            </div>
          ))}
        </div>
        <button
          onClick={() => pickTemplate(d.template)}
          className="mt-3 text-[11px] text-fuchsia-300 hover:underline"
        >
          Reset to template colors
        </button>
      </Section>

      <Section icon={Type} title="4. Font">
        <div className="flex flex-wrap gap-2">
          {FONTS.map((f) => (
            <button
              key={f.id}
              onClick={() => set({ font: f.id })}
              className={`px-3 py-2 rounded-xl text-xs border transition ${
                d.font === f.id ? "bg-fuchsia-500/20 border-fuchsia-500/50 text-white" : "bg-white/5 border-white/10 text-white/60 hover:text-white"
              }`}
              style={{ fontFamily: FONT_STACKS[f.id] }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Section>

      <Section icon={Layout} title="5. Icons on back">
        <p className="text-[11px] text-white/40 mb-2">Pick the socials printed on the back of your card.</p>
        <div className="flex flex-wrap gap-1.5">
          {socials.map((s) => {
            const active = (d.icons || []).includes(s.key);
            return (
              <button
                key={s.key}
                onClick={() => toggleIcon(s.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition ${
                  active ? "bg-fuchsia-500/20 border-fuchsia-500/50 text-white" : "bg-white/5 border-white/10 text-white/50 hover:text-white"
                }`}
              >
                <span>{s.emoji}</span>
                {s.label}
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}