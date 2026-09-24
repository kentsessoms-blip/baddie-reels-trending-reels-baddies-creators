import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";
import { Loader2, Upload, X } from "lucide-react";
import { ServiceBadge } from "@/lib/serviceIcons.jsx";

export default function LinkThumbnails({ profileId }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);

  const load = async () => {
    try {
      const lk = await base44.entities.BaddieLink.filter({ profile_id: profileId }, "order", 200);
      setLinks(lk);
    } catch {
      toast({ title: "Failed to load links", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [profileId]);

  const upload = async (link, file) => {
    if (!file) return;
    setUploadingId(link.id);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      const updated = await base44.entities.BaddieLink.update(link.id, { custom_image: file_url });
      setLinks((l) => l.map((x) => (x.id === link.id ? updated : x)));
      toast({ title: "Thumbnail updated" });
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploadingId(null);
    }
  };

  const removeThumb = async (link) => {
    try {
      const updated = await base44.entities.BaddieLink.update(link.id, { custom_image: "" });
      setLinks((l) => l.map((x) => (x.id === link.id ? updated : x)));
    } catch {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  if (loading) return <div className="grid place-items-center py-6"><Loader2 className="w-5 h-5 animate-spin text-fuchsia-400" /></div>;
  if (!links.length) return <p className="text-xs text-white/40 py-4 text-center">No links yet — add some in the Links tab first.</p>;

  return (
    <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
      {links.map((link) => (
        <div key={link.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 grid place-items-center bg-white/5">
            {link.custom_image ? (
              <>
                <img src={link.custom_image} alt="" className="w-full h-full object-cover" />
                <button onClick={() => removeThumb(link)} className="absolute inset-0 grid place-items-center bg-black/60 opacity-0 hover:opacity-100 transition">
                  <X className="w-4 h-4 text-white" />
                </button>
              </>
            ) : (
              <ServiceBadge link={link} size={36} />
            )}
          </div>
          <span className="flex-1 text-sm text-white/70 truncate">{link.label}</span>
          <label className="cursor-pointer text-white/50 hover:text-fuchsia-400 transition flex items-center gap-1.5 text-xs shrink-0">
            {uploadingId === link.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(link, e.target.files[0])} />
          </label>
        </div>
      ))}
    </div>
  );
}