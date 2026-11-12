import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Upload, Loader2, ShieldAlert } from "lucide-react";
import ProfilePrivacyControls from "@/components/ProfilePrivacyControls";
import JosylnBioReview from '@/components/josyln/JosylnBioReview';
import AgeRestrictionControls from "@/components/AgeRestrictionControls";
import ProfilePreview from '@/components/ProfilePreview';
import BaddiePageExtras from '@/components/BaddiePageExtras';
import { Image } from '@/components/ui/image';
import { profileUrl } from '@/lib/profileUrl';
import useDraftChanges from '@/components/dashboard/useDraftChanges';
import ProfileBackgroundEditor from '@/components/ProfileBackgroundEditor';
import ProfileLocationPanel from '@/components/profile/ProfileLocationPanel';
import ProfileAiHelper from '@/components/profile/ProfileAiHelper';
import ProfileAddLinkForm from '@/components/ProfileAddLinkForm';
import CreatorConversionSetup from '@/components/CreatorConversionSetup';
import PortfolioManager from '@/components/portfolio/PortfolioManager';
import VibesAnalyticsSummary from '@/components/analytics/VibesAnalyticsSummary';
import { IMAGE_ACCEPT, ImageUploadError, prepareImageForUpload } from '@/lib/imageUpload';
import DeleteAccountSection from '@/components/profile/DeleteAccountSection';

// Hard technical limit for the free-tier bio. Applies to all members equally —
// no paid-tier gating, no edit-count restriction, no shorter free-tier limit.
// Enforced client-side (textarea maxLength + counter) and server-side
// (BaddieProfile.bio schema maxLength) to protect storage and rendering.
const BIO_MAX_LENGTH = 2000;

export default function ProfileEditor({ profile, onSaved, onDirtyChange }) {
  const [form, setForm] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [links, setLinks] = useState([]);
  const [backgroundUploading, setBackgroundUploading] = useState(false);
  useDraftChanges(form, profile, saving || uploading || backgroundUploading, onDirtyChange);
  useEffect(() => {
    base44.entities.BaddieLink.filter({ profile_id: profile.id }, 'order', 200).then(setLinks);
    const unsubscribe = base44.entities.BaddieLink.subscribe(() => base44.entities.BaddieLink.filter({ profile_id: profile.id }, 'order', 200).then(setLinks));
    return unsubscribe;
  }, [profile.id]);

  useEffect(() => { setForm(profile); }, [profile]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const uploadPhoto = async (file) => {
    setUploading(true);
    try {
      const { file: preparedFile } = await prepareImageForUpload(file);
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: preparedFile });
      if (!file_url) throw new ImageUploadError('Storage did not return a photo URL.');
      set("photo_url", file_url);
    } catch (e) {
      toast({ title: "Upload failed", description: e.response?.data?.error || e.response?.data?.message || e.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const uploadCover = async (file) => {
    setUploading(true);
    try {
      const { file: preparedFile } = await prepareImageForUpload(file);
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: preparedFile });
      if (!file_url) throw new ImageUploadError('Storage did not return a photo URL.');
      set("cover_url", file_url);
    } catch (e) {
      toast({ title: "Upload failed", description: e.response?.data?.error || e.response?.data?.message || e.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    if (uploading || backgroundUploading) return;
    setSaving(true);
    try {
      const res = await base44.functions.invoke("saveProfile", {
        profileId: profile.id,
        fields: {
          username: form.username,
          display_name: form.display_name,
          bio: form.bio,
          photo_url: form.photo_url,
          cover_url: form.cover_url,
          location: form.location,
          occupation: form.occupation,
          website: form.website,
          theme_color: form.theme_color,
          theme_preset: form.theme_preset,
          background_url: form.background_url,
          // A stored photo must also be declared as the "image" background, or the
          // public profile keeps rendering the theme gradient and the photo never
          // appears (the reported defect: background_url saved, type left "none").
          background_type: form.background_url
            ? (form.background_type && form.background_type !== "none" ? form.background_type : "image")
            : (form.background_type || "none"),
          visibility: form.visibility || (form.is_private ? "private" : "public"),
          schedule_enabled: !!form.schedule_enabled,
          schedule_go_live_at: form.schedule_go_live_at || '',
          schedule_hide_at: form.schedule_hide_at || '',
          approved_emails: form.approved_emails || [],
          is_private: (form.visibility || "public") === "private",
          profile_password: form.profile_password,
          show_contact_form: form.show_contact_form !== false,
          gallery: form.gallery || [], video_url: form.video_url || '', music_url: form.music_url || '', phone_number: form.phone_number || '', email_button: !!form.email_button, phone_button: !!form.phone_button, text_button: !!form.text_button, store_url: form.store_url || '', tip_url: form.tip_url || '',
          is_age_restricted: !!form.is_age_restricted, age_restriction_reason: form.age_restriction_reason || '', requires_verified_age: !!form.requires_verified_age, adults_only: !!form.adults_only,
          allow_search_indexing: !!form.allow_search_indexing,
        },
      });
      const updated = res.data?.profile;
      await base44.entities.BaddieLink.updateMany(
        { profile_id: profile.id },
        { $set: { profile_visibility: form.visibility || "public", approved_emails: form.approved_emails || [] } }
      );
      toast({ title: 'Baddie Profile saved' });
      onSaved?.(updated);
    } catch (e) {
      toast({ title: e.response?.data?.error || 'Save failed', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start"><form onSubmit={save} className="space-y-5 min-w-0">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-fuchsia-500 to-pink-500 grid place-items-center text-2xl font-bold text-white shrink-0">
          {form.photo_url ? <Image src={form.photo_url} alt="" className="w-full h-full object-cover" /> : form.display_name?.[0]?.toUpperCase()}
        </div>
        <label className="cursor-pointer">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm hover:bg-white/10 transition">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload photo
          </span>
          <input type="file" accept={IMAGE_ACCEPT} className="hidden" disabled={uploading || saving || backgroundUploading} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) uploadPhoto(file); }} />
        </label>
      </div>
      <p className="text-xs opacity-50">For best results use 800 × 800 pixels (square), with your face centred; 400 × 400 minimum. JPG, PNG, or WebP under 10 MB. iPhone HEIC photos are converted when your device supports it. Press Save Changes to publish.</p>

      <VibesAnalyticsSummary />
      <ProfileAiHelper profile={form} onApply={(changes) => setForm((current) => ({ ...current, ...changes }))} />
      <CreatorConversionSetup form={form} set={set} />

      <PortfolioManager profileId={profile.id} />

      <div>
        <Label>Cover Banner</Label>
        <div className="mt-1.5 flex items-center gap-3">
          <div className="h-16 w-full max-w-[220px] rounded-xl overflow-hidden bg-white/5 border border-white/10 grid place-items-center">
            {form.cover_url ? <Image src={form.cover_url} alt="" className="w-full h-full object-cover" /> : <span className="text-xs text-white/30">No banner</span>}
          </div>
          <label className="cursor-pointer">
            <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs hover:bg-white/10 transition">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload
            </span>
            <input type="file" accept={IMAGE_ACCEPT} className="hidden" disabled={uploading || saving || backgroundUploading} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) uploadCover(file); }} />
          </label>
          {form.cover_url && <button type="button" disabled={uploading || saving} onClick={() => set("cover_url", "")} className="text-xs text-white/40 hover:text-white/70">Remove</button>}
        </div>
        <p className="mt-2 text-xs opacity-50">For best results use 1800 × 600 pixels (wide, 3:1), with the subject centred. JPG, PNG, or WebP under 10 MB. iPhone HEIC photos are converted when your device supports it. Press Save Changes to publish.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>Display Name</Label>
          <Input value={form.display_name || ""} onChange={(e) => set("display_name", e.target.value)} className="bg-white/5 border-white/10 mt-1.5" />
        </div>
        <div>
          <Label>Username (URL)</Label>
          <Input value={form.username || ''} onChange={(e) => set('username', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30))} className="bg-white/5 border-white/10 mt-1.5" />
          <p className="mt-1 text-xs text-white/40">baddielink.me/{form.username}</p>
        </div>
      </div>

      <div>
        <JosylnBioReview onAccept={text => set('bio', text)} />
        <Label>Bio</Label>
        <Textarea value={form.bio || ""} onChange={(e) => set("bio", e.target.value)} rows={3} maxLength={BIO_MAX_LENGTH} className="bg-white/5 border-white/10 mt-1.5" />
        <p className="text-[11px] text-white/40 mt-1">{(form.bio || "").length}/{BIO_MAX_LENGTH} characters</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label>Location</Label>
          <Input value={form.location || ""} onChange={(e) => set("location", e.target.value)} className="bg-white/5 border-white/10 mt-1.5" />
          <p className="mt-1 text-xs text-white/40">Free text shown on your page. Use “Where you represent” below for the city you represent and the privacy setting that governs showcases.</p>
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

      <ProfileBackgroundEditor value={form.background_url} onChange={(url) => set('background_url', url)} onChangeType={(type) => set('background_type', type)} onUploadingChange={setBackgroundUploading} disabled={saving || uploading} />

      <section aria-label="Where you represent" className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-white/50">Where you represent</p>
        <ProfileLocationPanel completionLabel="Save location settings" />
      </section>

      <ProfilePrivacyControls form={{ ...form, visibility: form.visibility || (form.is_private ? "private" : "public") }} set={set} />

      <AgeRestrictionControls form={form} set={set} />

      <div className="flex items-start justify-between gap-4 rounded-2xl border border-fuchsia-400/20 bg-fuchsia-500/[0.06] p-5">
        <div>
          <Label htmlFor="adults-only" className="flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-fuchsia-300" /> Adults only (18+)
          </Label>
          <p className="mt-1 text-xs text-white/50 leading-relaxed">
            Show a full-screen age-verification overlay before your profile loads. Visitors confirm once per browser session. This is a soft client gate — for hard server-side enforcement use the 18+ age-restricted toggle above.
          </p>
        </div>
        <Switch id="adults-only" checked={!!form.adults_only} onCheckedChange={(v) => set("adults_only", v)} />
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <div>
          <Label htmlFor="show-contact-form">Show “Let’s connect” form</Label>
          <p className="mt-1 text-xs text-white/50">Allow visitors to leave their contact details on your profile.</p>
        </div>
        <Switch id="show-contact-form" checked={form.show_contact_form !== false} onCheckedChange={(checked) => set("show_contact_form", checked)} />
      </div>

      <BaddiePageExtras form={form} set={set} />
      <Button type="submit" disabled={saving || uploading || backgroundUploading} className="w-full bg-gradient-to-r from-fuchsia-500 to-pink-500 hover:from-fuchsia-400 hover:to-pink-400 rounded-xl">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
      </Button>
      <div className="flex flex-wrap justify-center gap-3 text-sm"><a href={`/${profile.username}`} target="_blank" rel="noopener noreferrer" className="text-rose-300 underline">Preview My Page</a><button type="button" className="text-rose-300 underline" onClick={async () => { const url = profileUrl(profile.username); if (navigator.share) await navigator.share({ url, title: form.display_name }); else { await navigator.clipboard.writeText(url); toast({ title: 'Page link copied' }); } }}>Share My Page</button></div>
    </form><div className="min-w-0 self-stretch"><aside className="lg:sticky lg:top-24"><p className="mb-3 text-center text-xs font-semibold uppercase tracking-widest text-white/50">Live Baddie Profile preview</p><ProfilePreview profile={form} links={links} /><p className="mt-3 text-center text-xs text-white/40">Edits appear here before you save.</p></aside></div><div id="profile-link-actions" className="min-w-0 w-full lg:col-span-2 scroll-mt-24"><ProfileAddLinkForm profileId={profile.id} /></div><div className="min-w-0 lg:col-span-2"><DeleteAccountSection onDeleted={() => onDirtyChange?.(false)} /></div></div>
  );
}