import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Image } from "@/components/ui/image";
import { Loader2, Upload, X } from "lucide-react";
import { IMAGE_ACCEPT, ImageUploadError, prepareImageForUpload } from "@/lib/imageUpload";
import { portfolioDraft } from "@/lib/portfolio";

// One project, added or edited. The photo is required because a portfolio card
// is the work itself; title, discipline, description, date and a link are the
// consistent caption every card carries.
export default function PortfolioItemForm({ initial, saving, onSubmit, onCancel }) {
  const [draft, setDraft] = useState(() => portfolioDraft(initial));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const set = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { file: prepared } = await prepareImageForUpload(file);
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: prepared });
      if (!file_url) throw new ImageUploadError("Storage did not return a photo URL.");
      set("image_url", file_url);
    } catch (e) {
      setError(e.response?.data?.error || e.message || "Could not upload that photo.");
    } finally {
      setUploading(false);
    }
  };

  const ready = draft.title.trim() && draft.image_url && !uploading;

  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <div className="flex items-start gap-3">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/5">
          {draft.image_url ? (
            <>
              <Image src={draft.image_url} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => set("image_url", "")} aria-label="Remove photo" className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/75 text-white">
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <span className="grid h-full w-full place-items-center text-[11px] text-white/35">No photo</span>
          )}
        </div>
        <div className="min-w-0">
          <Label className="mb-1.5 block">Project photo</Label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs hover:bg-white/10">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {draft.image_url ? "Replace photo" : "Upload photo"}
            <input type="file" accept={IMAGE_ACCEPT} className="hidden" disabled={uploading || saving} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; upload(file); }} />
          </label>
          <p className="mt-1.5 text-[11px] leading-relaxed text-white/40">Landscape (4:3) looks best. JPG, PNG or WebP under 10 MB.</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label className="mb-1.5 block">Title</Label>
          <Input value={draft.title} maxLength={80} onChange={(e) => set("title", e.target.value)} placeholder="Neon campaign" className="border-white/10 bg-white/5" />
        </div>
        <div>
          <Label className="mb-1.5 block">Discipline</Label>
          <Input value={draft.category} maxLength={40} onChange={(e) => set("category", e.target.value)} placeholder="Photography" className="border-white/10 bg-white/5" />
        </div>
      </div>

      <div>
        <Label className="mb-1.5 block">Short description</Label>
        <Textarea value={draft.description} maxLength={240} rows={2} onChange={(e) => set("description", e.target.value)} placeholder="What the work was and who it was for." className="border-white/10 bg-white/5" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label className="mb-1.5 block">Project link</Label>
          <Input type="url" value={draft.link_url} onChange={(e) => set("link_url", e.target.value)} placeholder="https://" className="border-white/10 bg-white/5" />
        </div>
        <div>
          <Label className="mb-1.5 block">Date</Label>
          <Input type="date" value={draft.project_date} onChange={(e) => set("project_date", e.target.value)} className="border-white/10 bg-white/5" />
        </div>
      </div>

      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={!ready || saving} onClick={() => onSubmit({ ...draft, title: draft.title.trim(), category: draft.category.trim() })} className="rounded-lg bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white hover:from-fuchsia-400 hover:to-pink-400">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : initial?.id ? "Save project" : "Add project"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel} className="rounded-lg text-white/60 hover:text-white">Cancel</Button>
      </div>
    </div>
  );
}