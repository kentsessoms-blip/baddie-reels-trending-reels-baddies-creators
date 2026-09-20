import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/use-toast";
import { Plus, Trash2, ChevronUp, ChevronDown, Pencil, X, Loader2 } from "lucide-react";

const CATEGORIES = [
  { value: "social", label: "Social" },
  { value: "contact", label: "Contact Me" },
  { value: "creator", label: "Creator" },
  { value: "beauty", label: "Beauty & Business" },
  { value: "money", label: "Money" },
  { value: "music", label: "Music & Entertainment" },
  { value: "content", label: "Content" },
  { value: "professional", label: "Professional" },
];

export default function LinkManager({ profileId }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ category: "social", label: "", url: "" });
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

  const addLink = async (e) => {
    e.preventDefault();
    if (!draft.label || !draft.url) return;
    try {
      const created = await base44.entities.BaddieLink.create({
        profile_id: profileId,
        category: draft.category,
        label: draft.label,
        url: draft.url,
        enabled: true,
        order: links.length,
      });
      setLinks((l) => [...l, created]);
      setDraft({ category: "social", label: "", url: "" });
      setAdding(false);
      toast({ title: "Link added" });
    } catch (e) {
      toast({ title: "Failed to add", variant: "destructive" });
    }
  };

  const toggle = async (link) => {
    try {
      const updated = await base44.entities.BaddieLink.update(link.id, { enabled: !link.enabled });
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

  const grouped = CATEGORIES.map((c) => ({ ...c, items: links.filter((l) => l.category === c.value) })).filter((c) => c.items.length);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">{links.length} links · toggle, reorder, edit</p>
        <Button onClick={() => setAdding((a) => !a)} size="sm" className="rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
          <Plus className="w-4 h-4 mr-1" /> Add link
        </Button>
      </div>

      {adding && (
        <form onSubmit={addLink} className="p-4 rounded-xl bg-white/5 border border-fuchsia-500/30 space-y-3">
          <div className="flex justify-end"><X className="w-4 h-4 cursor-pointer text-white/40" onClick={() => setAdding(false)} /></div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs">Category</Label>
              <select
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                className="w-full mt-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm"
              >
                {CATEGORIES.map((c) => <option key={c.value} value={c.value} className="bg-[#1a1a24]">{c.label}</option>)}
              </select>
            </div>
            <div>
              <Label className="text-xs">Label</Label>
              <Input value={draft.label} onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))} placeholder="Instagram" className="bg-white/5 border-white/10 mt-1.5" />
            </div>
            <div>
              <Label className="text-xs">URL</Label>
              <Input value={draft.url} onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))} placeholder="https://" className="bg-white/5 border-white/10 mt-1.5" />
            </div>
          </div>
          <Button type="submit" size="sm" className="rounded-full">Add</Button>
        </form>
      )}

      {loading ? (
        <div className="grid place-items-center py-10"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
      ) : grouped.length === 0 ? (
        <div className="text-center py-12 text-white/40 text-sm">No links yet. Add your first one.</div>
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
                  <div className="flex-1 min-w-0">
                    {editingId === link.id ? (
                      <div className="space-y-2">
                        <Input defaultValue={link.label} onBlur={(e) => saveEdit(link, "label", e.target.value)} className="bg-white/10 border-white/10 h-8 text-sm" />
                        <Input defaultValue={link.url} onBlur={(e) => saveEdit(link, "url", e.target.value)} className="bg-white/10 border-white/10 h-8 text-sm" />
                      </div>
                    ) : (
                      <>
                        <p className="font-medium text-sm truncate">{link.label}</p>
                        <p className="text-xs text-white/40 truncate">{link.url}</p>
                      </>
                    )}
                  </div>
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