import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Pin, Trash2, Pencil, Check, X, ArrowUp, ArrowDown, ExternalLink, Info } from "lucide-react";

const MAX = { quote: 600, name: 80, role: 120, source_label: 80, source_url: 500 };
const PIN_LIMIT = 3;

const isValidUrl = (u) => {
  if (!u) return false;
  try { const url = new URL(u); return ["http:", "https:", "mailto:"].includes(url.protocol); }
  catch { return false; }
};

const empty = () => ({ quote: "", name: "", role: "", source_label: "", source_url: "", review_date: "" });

export default function TestimonialManager({ profile, user }) {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty());
  const [editId, setEditId] = useState(null);
  const [edit, setEdit] = useState(empty());

  const load = () => base44.entities.Testimonial.filter({ profile_id: profile.id }, "order", 100).then(setItems);
  useEffect(() => { load(); }, [profile.id]);

  const setField = (setter, k, v) => setter((p) => ({ ...p, [k]: v.length > (MAX[k] || 9999) ? v.slice(0, MAX[k]) : v }));

  const add = async (e) => {
    e.preventDefault();
    if (!form.quote.trim() || !form.name.trim()) { toast({ title: "Add a quote and a name.", variant: "destructive" }); return; }
    if (form.source_url && !isValidUrl(form.source_url)) { toast({ title: "Source link must be a valid http(s) or mailto URL.", variant: "destructive" }); return; }
    await base44.entities.Testimonial.create({
      profile_id: profile.id, owner_id: user.id,
      quote: form.quote.trim(), name: form.name.trim(),
      role: form.role.trim(), source_label: form.source_label.trim(),
      source_url: form.source_url.trim(), review_date: form.review_date || undefined,
      pinned: false, status: "draft", order: items.length,
    });
    setForm(empty()); load();
    toast({ title: "Testimonial saved as a draft." });
  };

  const startEdit = (it) => { setEditId(it.id); setEdit({ quote: it.quote || "", name: it.name || "", role: it.role || "", source_label: it.source_label || "", source_url: it.source_url || "", review_date: it.review_date || "" }); };
  const cancelEdit = () => { setEditId(null); setEdit(empty()); };

  // Optimistic: every review action lands on screen first, then the server call
  // runs. A failure puts the previous list back with a toast.
  const saveEdit = async (id) => {
    if (!edit.quote.trim() || !edit.name.trim()) { toast({ title: "Add a quote and a name.", variant: "destructive" }); return; }
    if (edit.source_url && !isValidUrl(edit.source_url)) { toast({ title: "Source link must be a valid http(s) or mailto URL.", variant: "destructive" }); return; }
    const previous = items;
    const patch = {
      quote: edit.quote.trim(), name: edit.name.trim(), role: edit.role.trim(),
      source_label: edit.source_label.trim(), source_url: edit.source_url.trim(),
      review_date: edit.review_date || undefined,
    };
    setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    cancelEdit();
    try {
      await base44.entities.Testimonial.update(id, patch);
      toast({ title: "Testimonial updated." });
    } catch {
      setItems(previous);
      toast({ title: "Testimonial wasn't updated", description: "Your previous text was restored.", variant: "destructive" });
    }
  };

  const togglePin = async (it) => {
    if (!it.pinned && items.filter((i) => i.pinned).length >= PIN_LIMIT) { toast({ title: `You can pin up to ${PIN_LIMIT} testimonials. Unpin one first.`, variant: "destructive" }); return; }
    const previous = items;
    setItems((list) => list.map((i) => (i.id === it.id ? { ...i, pinned: !i.pinned } : i)));
    try {
      await base44.entities.Testimonial.update(it.id, { pinned: !it.pinned });
    } catch {
      setItems(previous);
      toast({ title: "Pin wasn't updated", description: "Your previous setting was restored.", variant: "destructive" });
    }
  };

  const togglePublish = async (it) => {
    const previous = items;
    const next = it.status === "published" ? "draft" : "published";
    setItems((list) => list.map((i) => (i.id === it.id ? { ...i, status: next } : i)));
    try {
      await base44.entities.Testimonial.update(it.id, { status: next });
    } catch {
      setItems(previous);
      toast({ title: "Publish state wasn't saved", description: "Your previous setting was restored.", variant: "destructive" });
    }
  };

  const remove = async (it) => {
    const previous = items;
    setItems((list) => list.filter((i) => i.id !== it.id));
    try {
      await base44.entities.Testimonial.delete(it.id);
    } catch {
      setItems(previous);
      toast({ title: "Testimonial wasn't removed", description: "It is back in your list.", variant: "destructive" });
    }
  };

  const movePinned = async (it, dir) => {
    const pinned = items.filter((i) => i.pinned).sort((a, b) => a.order - b.order);
    const idx = pinned.findIndex((i) => i.id === it.id);
    const swap = idx + dir;
    if (swap < 0 || swap >= pinned.length) return;
    const previous = items;
    const reordered = [...pinned];
    [reordered[idx], reordered[swap]] = [reordered[swap], reordered[idx]];
    const orderById = new Map(reordered.map((i, n) => [i.id, n]));
    setItems((list) => list.map((i) => (orderById.has(i.id) ? { ...i, order: orderById.get(i.id) } : i)));
    try {
      await base44.entities.Testimonial.bulkUpdate(reordered.map((i, n) => ({ id: i.id, order: n })));
    } catch {
      setItems(previous);
      toast({ title: "Order wasn't saved", description: "Your pinned reviews were put back.", variant: "destructive" });
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="mb-4">
        <h2 className="text-lg font-bold">Testimonials</h2>
        <p className="mt-1 text-sm text-white/50">Pin up to {PIN_LIMIT} reviews to your public profile. Only published, pinned entries are shown publicly.</p>
      </div>

      <div className="mb-5 flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs text-white/55">
        <Info className="w-4 h-4 mt-0.5 shrink-0 text-white/40" />
        <p>Only publish genuine feedback you have permission to display. Attribution you enter is shown as written by you — it is not independently verified by BaddieLink, and reviewers are never labeled as verified.</p>
      </div>

      <form onSubmit={add} className="space-y-3 mb-6">
        <Textarea value={form.quote} onChange={(e) => setField(setForm, "quote", e.target.value)} placeholder="What did they say about working with you?" className="min-h-24 bg-white/5 border-white/10" />
        <div className="grid sm:grid-cols-2 gap-3">
          <Input value={form.name} onChange={(e) => setField(setForm, "name", e.target.value)} placeholder="Their name" className="bg-white/5 border-white/10" />
          <Input value={form.role} onChange={(e) => setField(setForm, "role", e.target.value)} placeholder="Role or company (optional)" className="bg-white/5 border-white/10" />
          <Input value={form.source_label} onChange={(e) => setField(setForm, "source_label", e.target.value)} placeholder="Source label, e.g. 'Google review' (optional)" className="bg-white/5 border-white/10" />
          <Input value={form.source_url} onChange={(e) => setField(setForm, "source_url", e.target.value)} placeholder="Source link https:// (optional)" className="bg-white/5 border-white/10" />
          <Input type="date" value={form.review_date} onChange={(e) => setField(setForm, "review_date", e.target.value)} className="bg-white/5 border-white/10" />
        </div>
        <Button type="submit" className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500">Add testimonial (saved as draft)</Button>
      </form>

      {items.length === 0
        ? <p className="text-sm text-white/40">No testimonials yet.</p>
        : <div className="space-y-3">
            {items.map((it) => {
              const editing = editId === it.id;
              if (editing) {
                return (
                  <div key={it.id} className="rounded-xl border border-white/15 p-4 space-y-3 bg-white/5">
                    <Textarea value={edit.quote} onChange={(e) => setField(setEdit, "quote", e.target.value)} placeholder="Quote / review" className="min-h-20 bg-white/5 border-white/10" />
                    <div className="grid sm:grid-cols-2 gap-2">
                      <Input value={edit.name} onChange={(e) => setField(setEdit, "name", e.target.value)} placeholder="Name" className="bg-white/5 border-white/10" />
                      <Input value={edit.role} onChange={(e) => setField(setEdit, "role", e.target.value)} placeholder="Role / company (optional)" className="bg-white/5 border-white/10" />
                      <Input value={edit.source_label} onChange={(e) => setField(setEdit, "source_label", e.target.value)} placeholder="Source label (optional)" className="bg-white/5 border-white/10" />
                      <Input value={edit.source_url} onChange={(e) => setField(setEdit, "source_url", e.target.value)} placeholder="Source link https:// (optional)" className="bg-white/5 border-white/10" />
                      <Input type="date" value={edit.review_date} onChange={(e) => setField(setEdit, "review_date", e.target.value)} className="bg-white/5 border-white/10" />
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveEdit(it.id)} className="rounded-lg bg-gradient-to-r from-fuchsia-500 to-pink-500"><Check className="w-3.5 h-3.5 mr-1" />Save</Button>
                      <Button size="sm" variant="ghost" onClick={cancelEdit}><X className="w-3.5 h-3.5 mr-1" />Cancel</Button>
                    </div>
                  </div>
                );
              }
              const srcOk = it.source_url && isValidUrl(it.source_url);
              const dateStr = it.review_date ? new Date(it.review_date).toLocaleDateString(undefined, { year: "numeric", month: "short" }) : "";
              return (
                <div key={it.id} className={`rounded-xl border p-4 ${it.pinned ? "border-fuchsia-500/40 bg-fuchsia-500/5" : "border-white/10"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm leading-relaxed text-white/85">&ldquo;{it.quote}&rdquo;</p>
                      <p className="mt-2 text-sm font-semibold">{it.name}{it.role && <span className="font-normal text-white/45"> · {it.role}</span>}{dateStr && <span className="font-normal text-white/35"> · {dateStr}</span>}</p>
                      {srcOk && <a href={it.source_url} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 inline-flex items-center gap-1 text-xs text-fuchsia-300 hover:underline">{it.source_label || "View source"} <ExternalLink className="w-3 h-3" /></a>}
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${it.status === "published" ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-white/50"}`}>{it.status === "published" ? "Published" : "Draft"}</span>
                      {it.pinned && <span className="text-[10px] px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 flex items-center gap-1"><Pin className="w-2.5 h-2.5" />Pinned</span>}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => togglePin(it)} className="border-white/15 bg-transparent text-white hover:bg-white/10"><Pin className="w-3.5 h-3.5 mr-1" />{it.pinned ? "Unpin" : "Pin"}</Button>
                    <Button size="sm" variant="outline" onClick={() => togglePublish(it)} className="border-white/15 bg-transparent text-white hover:bg-white/10">{it.status === "published" ? "Unpublish" : "Publish"}</Button>
                    {it.pinned && <>
                      <Button size="sm" variant="ghost" onClick={() => movePinned(it, -1)} className="text-white/60 hover:bg-white/10"><ArrowUp className="w-3.5 h-3.5" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => movePinned(it, 1)} className="text-white/60 hover:bg-white/10"><ArrowDown className="w-3.5 h-3.5" /></Button>
                    </>}
                    <Button size="sm" variant="ghost" onClick={() => startEdit(it)} className="text-white/60 hover:bg-white/10"><Pencil className="w-3.5 h-3.5 mr-1" />Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(it)} className="text-white/50 hover:text-rose-300"><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              );
            })}
          </div>}
    </section>
  );
}