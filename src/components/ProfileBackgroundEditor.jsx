import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Upload } from 'lucide-react';
import { IMAGE_ACCEPT, ImageUploadError, prepareImageForUpload } from '@/lib/imageUpload';

// Background photo: preview + upload/replace/remove only. The stored image URL is
// an internal hosting address, so it is never shown as a member-facing field.
// The photo only reaches the profile once it is saved, so the uploader also
// reports which background type to persist ("image" when set, "none" when removed).
export default function ProfileBackgroundEditor({ value, onChange, onChangeType, onUploadingChange, disabled }) {
  const picker = useRef(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const { file: preparedFile } = await prepareImageForUpload(file);
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file: preparedFile });
      if (!file_url) throw new ImageUploadError('Storage did not return a photo URL.');
      onChange(file_url);
      onChangeType?.('image');
      toast({ title: 'Photo uploaded', description: 'Press Save Changes to publish it on your profile.' });
    } catch (e) {
      // The previous photo is left untouched, so a failed upload never clears it.
      toast({
        title: e instanceof ImageUploadError ? 'Photo not uploaded' : 'Background photo upload failed',
        description: e.message || e.response?.data?.error || e.response?.data?.message,
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  const remove = () => {
    onChange('');
    onChangeType?.('none');
  };

  return <div className="space-y-2">
    <Label>Background Photo</Label>
    <div className="flex flex-wrap items-center gap-3">
      <div className="h-16 w-full max-w-[220px] overflow-hidden rounded-xl border border-border bg-muted/10 grid place-items-center">
        {value ? <Image src={value} alt="Background photo preview" className="h-full w-full" /> : <span className="text-xs opacity-50">No background photo</span>}
      </div>
      <Button type="button" variant="outline" disabled={disabled || uploading} onClick={() => picker.current?.click()}>
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{uploading ? 'Uploading…' : value ? 'Replace photo' : 'Upload photo'}
      </Button>
      <input ref={picker} type="file" accept={IMAGE_ACCEPT} className="hidden" disabled={disabled || uploading} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; upload(file); }} />
      {value && !uploading && <Button type="button" variant="ghost" disabled={disabled} onClick={remove}>Remove</Button>}
    </div>
    {uploading && <div className="max-w-[220px] space-y-1" role="status" aria-live="polite">
      <div className="h-1.5 w-full rounded-full bg-fuchsia-400/70 animate-pulse" />
      <p className="text-[11px] opacity-60">Uploading your photo…</p>
    </div>}
    <p className="text-xs opacity-50">JPG, PNG, or WebP under 10 MB. iPhone HEIC photos are converted when your device supports it. Press Save Changes to publish. For best results use <span className="whitespace-nowrap">1080 × 1920</span> pixels (portrait).</p>
  </div>;
}