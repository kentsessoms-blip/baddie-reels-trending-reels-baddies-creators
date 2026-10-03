import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import { toast } from '@/components/ui/use-toast';
import { Loader2, Upload, X } from 'lucide-react';

export default function LinkBackgroundEditor({ value, onChange, onUploadingChange, disabled = false }) {
  const [uploading, setUploading] = useState(false);
  const upload = async (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      toast({ title: 'Choose a JPG, PNG, or WebP under 10 MB', variant: 'destructive' });
      return;
    }
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      await onChange(file_url);
    } catch (e) {
      toast({ title: 'Could not save background photo', description: e.response?.data?.error || e.response?.data?.message || e.message, variant: 'destructive' });
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  };
  return <div className="space-y-2">
    <p className="text-xs font-medium text-white/80">Link background photo (optional)</p>
    {value && <div className="relative h-20 overflow-hidden rounded-lg border border-white/15"><Image src={value} alt="Link background preview" className="h-full w-full object-cover" /><button type="button" disabled={disabled || uploading} onClick={() => onChange('')} aria-label="Remove link background photo" className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white"><X className="h-4 w-4" /></button></div>}
    <label className={`inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/80 ${disabled || uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-white/10'}`}>
      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{uploading ? 'Uploading…' : value ? 'Replace photo' : 'Upload photo'}
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled || uploading} className="hidden" onChange={(event) => { upload(event.target.files?.[0]); event.target.value = ''; }} />
    </label>
  </div>;
}