import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Upload } from 'lucide-react';

// Background photo: preview + upload/replace/remove only. The stored image URL is
// an internal hosting address, so it is never shown as a member-facing field —
// the value is still carried through onChange exactly as before.
export default function ProfileBackgroundEditor({ value, onChange, onUploadingChange, disabled }) {
  const picker = useRef(null);
  const [uploading, setUploading] = useState(false);
  const upload = async (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      toast({ title: 'Choose a JPG, PNG, or WebP under 10 MB', variant: 'destructive' });
      return;
    }
    setUploading(true);
    onUploadingChange(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
    } catch (e) {
      toast({ title: 'Background photo upload failed', description: e.response?.data?.error || e.response?.data?.message || e.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      onUploadingChange(false);
    }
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
      <input ref={picker} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={disabled || uploading} onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
      {value && <Button type="button" variant="ghost" disabled={disabled || uploading} onClick={() => onChange('')}>Remove</Button>}
    </div>
    <p className="text-xs opacity-50">JPG, PNG, or WebP under 10 MB. Choose a photo from your device.</p>
  </div>;
}