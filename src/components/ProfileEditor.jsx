import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Upload, Loader2 } from "lucide-react";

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

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await base44.entities.BaddieProfile.update(profile.id, {
        display_name: form.display_name,
        bio: form.bio,
        photo_url: form.photo_url,
        location: form.location,
        occupation: form.occupation,
        website: form.website,
        theme_color: form.theme_color,
        background_url: form.background_url,
        is_private: form.is_private,
        profile_password: form.profile_password,
        verified: form.verified,
      });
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

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>Display Name</Label>
          <Input value={form.display_name || ""} onChange={(e) => set("display_name", e.target.value)} className="bg-white/5 border-white/10 mt-1.5" />
        </div>
        <div>
          <Label>Username (URL)</Label>
          <Input value={`baddie.card/u/${form.username}`} disabled className="bg-white/5 border-white/10 mt-1.5 text-white/40" />
        </div>
      </div>

      <div>
        <Label>Bio</Label>
        <Textarea value={form.bio || ""} onChange={(e) => set("bio", e.target.value)} rows={2} className="bg-white/5 border-white/10 mt-1.5" />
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

      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
        <div>
          <p className="font-medium text-sm">Private profile</p>
          <p className="text-xs text-white/40">Require a password to view</p>
        </div>
        <Switch checked={!!form.is_private} onCheckedChange={(v) => set("is_private", v)} />
      </div>

      {form.is_private && (
        <div>
          <Label>Profile Password</Label>
          <Input value={form.profile_password || ""} onChange={(e) => set("profile_password", e.target.value)} className="bg-white/5 border-white/10 mt-1.5" />
        </div>
      )}

      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10">
        <div>
          <p className="font-medium text-sm">Verified badge</p>
          <p className="text-xs text-white/40">Show the checkmark (admin-granted)</p>
        </div>
        <Switch checked={!!form.verified} onCheckedChange={(v) => set("verified", v)} />
      </div>

      <Button type="submit" disabled={saving} className="w-full bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:from-fuchsia-400 hover:to-pink-400 rounded-xl">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save profile"}
      </Button>
    </form>
  );
}