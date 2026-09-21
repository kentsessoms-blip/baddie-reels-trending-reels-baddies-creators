import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Plus, Trash2, ChevronUp, ChevronDown, Pencil, Loader2, Star, LockKeyhole } from "lucide-react";
import AddLinkPanel from "@/components/AddLinkPanel";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/lib/baddieServices";

export default function LinkManager({ profileId }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const lk = await base44.entities.BaddieLink.filter({ profile_id: profileId }, "order", 200);
      setLinks(lk);
    } catch (e) {
      toast({ title: "Failed to load links", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [profileId]);

  const onAdded = (created) => {
    setLinks((l) => [...l, created]);
    setAdding(false);
  };

  const toggle = async (link) => {
    try {
      const updated = await base44.entities.BaddieLink.update(link.id, { enabled: !link.enabled });
      setLinks((l) => l.map((x) => (x.id === link.id ? updated : x)));
    } catch (e) {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const toggleFeatured = async (link) => {
    try {
      const updated = await base44.entities.BaddieLink.update(link.id, { featured: !link.featured });
      setLinks((l) => l.map((x) => (x.id === link.id ? updated : x)));
    } catch (e) {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const remove = async (link) => {
    try {
      await base44.entities.BaddieLink.delete(link.id);
      setLinks((l) => l.filter((x) => x.id !== link.id));
      toast({ title: "Link deleted" });
    } catch (e) {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const move = async (link, dir) => {
    const idx = links.findIndex((l) => l.id === link.id);
    const swap = links[idx + dir];
    if (!swap) return;
    try {
      await base44.entities.BaddieLink.bulkUpdate([
        { id: link.id, order: swap.order },
        { id: swap.id, order: link.order },
      ]);
      setLinks((l) => {
        const next = [...l];
        [next[idx], next[idx + dir]] = [next[idx + dir], next[idx]];
        return next;
      });
    } catch (e) {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const saveEdit = async (link, field, value) => {
    try {
      const updated = await base44.entities.BaddieLink.update(link.id, { [field]: value });
      setLinks((l) => l.map((x) => (x.id === link.id ? updated : x)));
    } catch (e) {
      toast({ title: "Failed", variant: "destructive" });
    }
  };

  const grouped = CATEGORY_ORDER.map((c) => ({ value: c, label: CATEGORY_LABELS[c], items: links.filter((l) => l.category === c) })).filter((c) => c.items.length);

  const Icon = ({ link, size = "text-lg" }) =>
    link.custom_image ? (
      <img src={link.custom_image} alt="" className="w-9 h-9 rounded-xl object-cover shrink-0" />
    ) : (
      <span className={`w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-pink-500/30 grid place-items-center ${size} shrink-0`}>
        {link.icon || "🔗"}
      </span>
    );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">{links.length} links · toggle, reorder, feature, edit</p>
        <Button onClick={() => setAdding((a) => !a)} size="sm" className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
          <Plus className="w-4 h-4 mr-1" /> Add link
        </Button>
      </div>

      {adding && <AddLinkPanel profileId={profileId} onAdded={onAdded} onClose={() => setAdding(false)} />}

      {loading ? (
        <div className="grid place-items-center py-10"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-12 text-white/40 text-sm">No links yet. Tap "Add link" to browse services or add a custom link.</div>
      ) : (
        grouped.map((cat) => (
          <div key={cat.value}>
            <p className="text-[11px] uppercase tracking-widest text-white/30 mb-2">{cat.label}</p>
            <div className="space-y-2">
              {cat.items.map((link, i) => (
                <div key={link.id} className="flex items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex flex-col">
                    <button onClick={() => move(link, -1)} disabled={i === 0} className="text-white/30 hover:text-white disabled:opacity-20"><ChevronUp className="w-4 h-4" /></button>
                    <button onClick={() => move(link, 1)} disabled={i === cat.items.length - 1} className="text-white/30 hover:text-white disabled:opacity-20"><ChevronDown className="w-4 h-4" /></button>
                  </div>
                  <Icon link={link} />
                  <div className="flex-1 min-w-0">
                    {editingId === link.id ? (
                      <div className="space-y-2">
                        <input defaultValue={link.label} onBlur={(e) => saveEdit(link, "label", e.target.value)} className="w-full px-2 py-1 rounded bg-white/10 border border-white/10 text-sm" />
                        <input defaultValue={link.url} onBlur={(e) => saveEdit(link, "url", e.target.value)} className="w-full px-2 py-1 rounded bg-white/10 border border-white/10 text-xs" />
                      </div>
                    ) : (
                      <>
                        <p className="font-medium text-sm truncate flex items-center gap-1.5">
                          {link.label}
                          {link.featured && <Star className="w-3 h-3 text-fuchsia-400 fill-fuchsia-400" />}
                          {link.access_level && link.access_level !== "public" && <LockKeyhole className="w-3 h-3 text-amber-300" />}
                        </p>
                        <p className="text-xs text-white/40 truncate">{link.url}</p>
                        <select value={link.access_level || "public"} onChange={(e) => saveEdit(link, "access_level", e.target.value)} className="mt-1 bg-transparent text-[11px] text-white/50"><option value="public">Public</option><option value="password">Password</option><option value="subscriber">Subscribers only</option></select>
                      </>
                    )}
                  </div>
                  <button onClick={() => toggleFeatured(link)} title="Feature prominently" className={`p-1 ${link.featured ? "text-fuchsia-400" : "text-white/30 hover:text-white"}`}><Star className="w-4 h-4" /></button>
                  <button onClick={() => setEditingId(editingId === link.id ? null : link.id)} className="text-white/40 hover:text-fuchsia-400 p-1"><Pencil className="w-4 h-4" /></button>
                  <Switch checked={link.enabled} onCheckedChange={() => toggle(link)} />
                  <button onClick={() => remove(link)} className="text-white/40 hover:text-red-400 p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}