import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { detectService, servicesByCategory, CATEGORY_LABELS, CATEGORY_ORDER, BADDIE_EXCLUSIVES, findService, SERVICE_CATALOG } from "@/lib/baddieServices";
import { Search, X, Upload, Loader2, Plus, Sparkles } from "lucide-react";
import LinkBackgroundEditor from "@/components/LinkBackgroundEditor";
import { ServiceBadge } from "@/lib/serviceIcons";
import { Image } from "@/components/ui/image";

const STYLES = [
  { value: "default", label: "Glass" },
  { value: "solid", label: "Solid" },
  { value: "outline", label: "Outline" },
  { value: "pill", label: "Pill" },
];

const EMPTY_DRAFT = { category: "social", label: "", url: "", icon: "", custom_image: "", background_image: "", button_style: "default", featured: false, is_18_plus: false, access_level: "public", access_password: "", subscriber_emails: [] };

// `initialService` opens the form already filled with one catalog service, so a
// suggested link can be added in a single tap.
export default function AddLinkPanel({ profileId, order = 0, onAdded, onClose, initialMode = "pick", autoFocusUrl = true, initialService = null }) {
  const preset = initialService ? findService(initialService) : null;
  const [mode, setMode] = useState(preset ? "custom" : initialMode); // pick | custom
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState(preset ? { ...EMPTY_DRAFT, category: preset.category, label: preset.label, icon: preset.emoji, url: preset.urlPrefix || "" } : EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [backgroundUploading, setBackgroundUploading] = useState(false);

  const grouped = servicesByCategory();
  const q = query.toLowerCase();
  const filtered = Object.fromEntries(
    Object.entries(grouped).map(([cat, items]) => [cat, items.filter((s) => s.label.toLowerCase().includes(q))]).filter(([, items]) => items.length)
  );

  const pickService = (s) => {
    setDraft((d) => ({
      ...d,
      category: s.category,
      label: s.label,
      icon: s.emoji,
      url: d.url || (s.urlPrefix ? s.urlPrefix : ""),
      button_style: s.category === "social" ? "default" : "default",
    }));
    setMode("custom");
  };

  const pickExclusive = (ex) => {
    setDraft((d) => ({ ...d, category: ex.category, label: ex.label, icon: "", url: "" }));
    setMode("custom");
  };

  // Auto-detect on URL change
  const onUrlChange = (val) => {
    const detected = detectService(val);
    setDraft((d) => {
      // only auto-fill label/icon if user hasn't customized, or current label matches a known service
      const currentIsKnown = findService(d.icon) || SERVICE_LABELS.has(d.label);
      return {
        ...d,
        url: val,
        label: detected && (currentIsKnown || !d.label) ? detected.label : d.label,
        icon: detected && (currentIsKnown || !d.icon) ? detected.emoji : d.icon,
        category: detected && (currentIsKnown || d.category === "social") ? detected.category : d.category,
      };
    });
  };

  const uploadImage = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setDraft((d) => ({ ...d, custom_image: file_url }));
    } catch (e) {
      toast({ title: "Upload failed", description: e.response?.data?.error || e.response?.data?.message || e.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (uploading || backgroundUploading) return;
    if (!draft.label || !draft.url) {
      toast({ title: "Add a label and URL", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const profile = await base44.entities.BaddieProfile.get(profileId);
      const created = await base44.entities.BaddieLink.create({
        profile_id: profileId,
        profile_visibility: profile.visibility || (profile.is_private ? "private" : "public"),
        profile_is_age_restricted: !!profile.is_age_restricted,
        approved_emails: profile.approved_emails || [],
        category: draft.category,
        label: draft.label,
        url: draft.url,
        icon: draft.icon,
        custom_image: draft.custom_image,
        background_image: draft.background_image,
        button_style: draft.button_style,
        featured: draft.featured,
        is_18_plus: draft.is_18_plus,
        enabled: true,
        access_level: draft.access_level,
        access_password: draft.access_password,
        subscriber_emails: draft.subscriber_emails,
        order,
      });
      onAdded?.(created);
      onClose?.();
      toast({ title: "Link added ✨" });
    } catch (e) {
      toast({ title: "Failed to add", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 rounded-xl bg-white/5 border border-fuchsia-500/30">
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-1 p-1 rounded-lg bg-white/5">
          <button onClick={() => setMode("pick")} className={`px-3 py-1.5 rounded-md text-xs font-medium ${mode === "pick" ? "bg-fuchsia-500 text-white" : "text-white/50"}`}>Links</button>
          <button onClick={() => setMode("custom")} className={`px-3 py-1.5 rounded-md text-xs font-medium ${mode === "custom" ? "bg-fuchsia-500 text-white" : "text-white/50"}`}>Add a custom link</button>
        </div>
        {onClose && <X className="w-4 h-4 cursor-pointer text-white/40 hover:text-white" onClick={onClose} />}
      </div>

      {mode === "pick" ? (
        <div>
          <div className="relative mb-3">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search services…" className="pl-9 bg-white/5 border-white/10" />
          </div>

          {!query && (
            <div className="mb-4">
              <p className="text-[11px] uppercase tracking-widest text-fuchsia-400/70 mb-2 flex items-center gap-1"><Sparkles className="w-3 h-3" /> Baddie quick buttons</p>
              <div className="flex flex-wrap gap-1.5">
                {BADDIE_EXCLUSIVES.map((ex) => (
                  <button key={ex.label} onClick={() => pickExclusive(ex)} className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs hover:border-fuchsia-400/50 hover:bg-white/10 transition">
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="max-h-72 overflow-y-auto space-y-4 pr-1">
            {CATEGORY_ORDER.filter((c) => filtered[c]).map((cat) => (
              <div key={cat}>
                <p className="text-[11px] uppercase tracking-widest text-white/30 mb-2">{CATEGORY_LABELS[cat]}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {filtered[cat].map((s) => (
                    <button key={s.key} onClick={() => pickService(s)} className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-white/5 border border-white/10 text-xs hover:border-fuchsia-400/50 hover:bg-white/10 transition text-left">
                      <ServiceBadge link={{ icon: s.key }} size={24} />
                      <span className="min-w-0 break-words">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {Object.keys(filtered).length === 0 && <p className="text-center text-white/30 text-sm py-6">No services match "{query}"</p>}
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label className="text-xs">URL</Label>
            <Input value={draft.url} onChange={(e) => onUrlChange(e.target.value)} placeholder="Paste a link — we auto-detect the icon" className="bg-white/5 border-white/10 mt-1.5" autoFocus={autoFocusUrl} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Label</Label>
              <Input value={draft.label} onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))} className="bg-white/5 border-white/10 mt-1.5" />
            </div>
            <div>
              <Label className="text-xs">Category</Label>
              <select value={draft.category} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} className="w-full mt-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
                {CATEGORY_ORDER.map((c) => <option key={c} value={c} className="bg-[#1a1a24]">{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Icon (emoji)</Label>
              <Input value={draft.icon} onChange={(e) => setDraft((d) => ({ ...d, icon: e.target.value }))} placeholder="📸" className="bg-white/5 border-white/10 mt-1.5" />
            </div>
            <div>
              <Label className="text-xs">Button style</Label>
              <select value={draft.button_style} onChange={(e) => setDraft((d) => ({ ...d, button_style: e.target.value }))} className="w-full mt-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm">
                {STYLES.map((s) => <option key={s.value} value={s.value} className="bg-[#1a1a24]">{s.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <Label className="text-xs">Custom icon image (optional)</Label>
            <div className="flex items-center gap-3 mt-1.5">
              <label className="cursor-pointer">
                <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs hover:bg-white/10">
                  {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />} Upload
                </span>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && uploadImage(e.target.files[0])} />
              </label>
              {draft.custom_image && <Image src={draft.custom_image} alt="" className="w-8 h-8 rounded-lg object-cover" />}
            </div>
          </div>
          <LinkBackgroundEditor value={draft.background_image} onChange={(url) => setDraft((d) => ({ ...d, background_image: url }))} onUploadingChange={setBackgroundUploading} disabled={saving} />
          <div className="grid sm:grid-cols-2 gap-3">
            <div><Label className="text-xs">Access</Label><select value={draft.access_level} onChange={(e) => setDraft((d) => ({ ...d, access_level: e.target.value }))} className="w-full mt-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm"><option value="public" className="bg-[#1a1a24]">Public</option><option value="password" className="bg-[#1a1a24]">Password</option><option value="subscriber" className="bg-[#1a1a24]">Subscribers only</option></select></div>
            {draft.access_level === "password" && <div><Label className="text-xs">Password</Label><Input value={draft.access_password} onChange={(e) => setDraft((d) => ({ ...d, access_password: e.target.value }))} className="bg-white/5 border-white/10 mt-1.5" /></div>}
          </div>
          {draft.access_level === "subscriber" && <div><Label className="text-xs">Subscriber emails</Label><Input value={draft.subscriber_emails.join(", ")} onChange={(e) => setDraft((d) => ({ ...d, subscriber_emails: e.target.value.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean) }))} placeholder="subscriber@example.com" className="bg-white/5 border-white/10 mt-1.5" /></div>}
          <label className="flex items-center gap-2 text-xs text-white/60 cursor-pointer"><input type="checkbox" checked={draft.featured} onChange={(e) => setDraft((d) => ({ ...d, featured: e.target.checked }))} className="accent-fuchsia-500" />Show as prominent icon row at the top of my profile</label>
          <label className="flex items-center gap-2 text-xs text-white/60 cursor-pointer"><input type="checkbox" checked={draft.is_18_plus} onChange={(e) => setDraft((d) => ({ ...d, is_18_plus: e.target.checked }))} className="accent-rose-500" />Mark this link as 18+ (grouped under a hideable divider on my profile)</label>
          <Button type="submit" disabled={saving || uploading || backgroundUploading} className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4 mr-1" /> Add link</>}
          </Button>
        </form>
      )}
    </div>
  );
}

// helper set of known service labels for auto-detect logic
const SERVICE_LABELS = new Set(SERVICE_CATALOG.map((s) => s.label));