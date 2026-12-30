import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "@/components/ui/image";
import { Loader2, Upload, X } from "lucide-react";

const BLANK = { name: "", description: "", price: "", image_url: "", buy_url: "", sold_out: false };

// Price is typed in dollars and stored as whole cents. Images go to public
// storage because the storefront is shown to every visitor.
export default function StorefrontEditor({ profile, product, nextOrder = 0, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...BLANK,
    ...(product
      ? { ...product, price: Number(product.price_cents) ? (Number(product.price_cents) / 100).toFixed(2) : "" }
      : {}),
  }));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function upload(file) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("image_url", file_url);
    } catch (e) {
      setError("That photo couldn't be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    const cents = Math.round(Number(form.price) * 100);
    if (!form.name.trim()) {
      setError("Add a product name.");
      return;
    }
    if (!Number.isFinite(cents) || cents < 0) {
      setError("Enter a price in dollars, like 24.00.");
      return;
    }
    setBusy(true);
    setError("");
    const payload = {
      profile_id: profile.id,
      owner_id: profile.created_by_id,
      name: form.name.trim().slice(0, 80),
      description: String(form.description || "").trim().slice(0, 240),
      price_cents: cents,
      currency: "USD",
      image_url: String(form.image_url || "").trim(),
      buy_url: String(form.buy_url || "").trim(),
      sold_out: !!form.sold_out,
      visible: form.visible !== false,
    };
    try {
      const saved = product?.id
        ? await base44.entities.ProfileProduct.update(product.id, payload)
        : await base44.entities.ProfileProduct.create({ ...payload, order: nextOrder });
      onSaved(saved);
    } catch (e) {
      setError("That product couldn't be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-3 rounded-2xl border border-white/12 bg-white/[0.03] p-4">
      <h3 className="text-sm font-bold text-white">{product?.id ? "Edit product" : "Add a product"}</h3>

      <div className="space-y-1">
        <Label className="text-xs text-white/60">Product name</Label>
        <Input maxLength={80} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Signature hoodie" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label className="text-xs text-white/60">Price (USD)</Label>
          <Input type="number" min="0" step="0.01" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="24.00" />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-white/60">Checkout link</Label>
          <Input value={form.buy_url} onChange={(e) => set("buy_url", e.target.value)} placeholder="https://" />
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-xs text-white/60">Description</Label>
        <textarea
          className="min-h-[64px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
          maxLength={240}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="One line buyers see under the name."
        />
      </div>

      <div className="space-y-2">
        <Label className="text-xs text-white/60">Product photo</Label>
        {form.image_url ? (
          <div className="flex items-center gap-3">
            <span className="block h-16 w-16 overflow-hidden rounded-lg border border-white/15">
              <Image src={form.image_url} alt="" className="h-full w-full object-cover" fittingType="fill" />
            </span>
            <Button type="button" variant="outline" size="sm" className="bg-transparent" onClick={() => set("image_url", "")}>
              <X className="h-3.5 w-3.5" /> Remove
            </Button>
          </div>
        ) : (
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/20 px-3 py-3 text-xs text-white/60">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? "Uploading…" : "Upload a photo (public)"}
            <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e) => upload(e.target.files?.[0])} />
          </label>
        )}
      </div>

      <label className="flex items-center gap-2 text-xs text-white/70">
        <input type="checkbox" checked={!!form.sold_out} onChange={(e) => set("sold_out", e.target.checked)} /> Sold out
      </label>

      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={busy || uploading}>{busy ? "Saving…" : "Save product"}</Button>
        <Button type="button" variant="outline" className="bg-transparent" disabled={busy} onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}