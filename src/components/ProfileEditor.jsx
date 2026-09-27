import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Upload, Loader2 } from "lucide-react";
import ProfilePrivacyControls from "@/components/ProfilePrivacyControls";

// Hard technical limit for the free-tier bio. Applies to all members equally —
// no paid-tier gating, no edit-count restriction, no shorter free-tier limit.
// Enforced client-side (textarea maxLength + counter) and server-side
// (BaddieProfile.bio schema maxLength) to protect storage and rendering.
const BIO_MAX_LENGTH = 2000;

export default function ProfileEditor({ profile, onSaved }) {
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { setForm(profile); }, [profile]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const uploadPhoto = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("photo_url", file_url);
    } catch (e) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const uploadCover = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("cover_url", file_url);
    } catch (e) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await base44.functions.invoke("saveProfile", {
        profileId: profile.id,
        fields: {
          display_name: form.display_name,
          bio: form.bio,
          photo_url: form.photo_url,
          cover_url: form.cover_url,
          location: form.location,
          occupation: form.occupation,
          website: form.website,
          theme_color: form.theme_color,
          background_url: form.background_url,
          visibility: form.visibility || (form.is_private ? "private" : "public"),
          approved_emails: form.approved_emails || [],
          is_private: (form.visibility || "public") === "private",
          profile_password: form.profile_password,
          show_contact_form: form.show_contact_form !== false,
        },
      });
      const updated = res.data?.profile;
      await base44.entities.BaddieLink.updateMany(
        { profile_id: profile.id },
        { $set: { profile_visibility: form.visibility || "public", approved_emails: form.approved_emails || [] } }
      );
      toast({ title: "Profile saved" });
      onSaved?.(updated);
    } catch (e) {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-2xl font-bold text-white shrink-0">
          {form.photo_url ? <img src={form.photo_url} alt="" className="w-full h-full object-cover" /> : form.display_name?.[0]?.toUpperCase()}
        </div>
        <label className="cursor-pointer">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload photo
          </span>
          <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && uploadPhoto(e.target.files[0])} />
        </label>
      </div>

      <div>
        <Label>Cover Banner</Label>
        <div className="mt-1.5 flex items-center gap-3">
          <div className="h-16 w-full max-w-[220px] rounded-xl overflow-hidden bg-white/5 border border-white/10 grid place-items-center">
            {form.cover_url ? <img src={form.cover_url} alt="" className="w-full h-full object-cover" /> : <span className="text-xs text-white/30">No banner</span>}
          </div>
          <label className="cursor-pointer">
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs hover:bg-white/10 transition">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && uploadCover(e.target.files[0])} />
          </label>
          {form.cover_url && <button type="button" onClick={() => set("cover_url", "")} className="text-xs text-white/40 hover:text-white/70">Remove</button>}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>Display Name</Label>
          <Input value={form.display_name || ""} onChange={(e) => set("display_name", e.target.value)} className="bg-white/5 border-white/10 mt-1.5" />
        </div>
        <div>
          <Label>Username (URL)</Label>
          <Input value={`baddielink.me/${form.username}`} disabled className="bg-white/5 border-white/10 mt-1.5 text-white/40" />
        </div>
      </div>

      <div>
        <Label>Bio</Label>
        <Textarea value={form.bio || ""} onChange={(e) => set("bio", e.target.value)} rows={3} maxLength={BIO_MAX_LENGTH} className="bg-white/5 border-white/10 mt-1.5" />
        <p className="text-[11px] text-white/40 mt-1">{(form.bio || "").length}/{BIO_MAX_LENGTH} characters</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>Location</Label>
          <Input value={form.location || ""} onChange={(e) => set("location", e.target.value)} className="bg-white/5 border-white/10 mt-1.5" />
        </div>
        <div>
          <Label>Occupation / Business</Label>
          <Input value={form.occupation || ""} onChange={(e) => set("occupation", e.target.value)} className="bg-white/5 border-white/10 mt-1.5" />
        </div>
      </div>

      <div>
        <Label>Personal Website</Label>
        <Input value={form.website || ""} onChange={(e) => set("website", e.target.value)} placeholder="https://" className="bg-white/5 border-white/10 mt-1.5" />
      </div>

      <div>
        <Label>Theme Color</Label>
        <div className="flex items-center gap-3 mt-1.5">
          <input type="color" value={form.theme_color || "#ec4899"} onChange={(e) => set("theme_color", e.target.value)} className="w-12 h-10 rounded cursor-pointer bg-transparent border border-white/10" />
          <Input value={form.theme_color || ""} onChange={(e) => set("theme_color", e.target.value)} className="bg-white/5 border-white/10 max-w-[160px]" />
        </div>
      </div>

      <div>
        <Label>Background Image URL</Label>
        <Input value={form.background_url || ""} onChange={(e) => set("background_url", e.target.value)} placeholder="https://... (optional)" className="bg-white/5 border-white/10 mt-1.5" />
      </div>

      <ProfilePrivacyControls form={{ ...form, visibility: form.visibility || (form.is_private ? "private" : "public") }} set={set} />

      <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <div>
          <Label htmlFor="show-contact-form">Show “Let’s connect” form</Label>
          <p className="mt-1 text-xs text-white/50">Allow visitors to leave their contact details on your profile.</p>
        </div>
        <Switch id="show-contact-form" checked={form.show_contact_form !== false} onCheckedChange={(checked) => set("show_contact_form", checked)} />
      </div>

      <Button type="submit" disabled={saving} className="w-full bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:from-fuchsia-400 hover:to-pink-400 rounded-xl">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save profile"}
      </Button>
    </form>
  );
}