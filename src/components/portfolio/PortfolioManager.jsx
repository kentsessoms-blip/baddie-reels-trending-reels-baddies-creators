import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import PortfolioItemForm from "@/components/portfolio/PortfolioItemForm";
import { MAX_PROJECTS } from "@/lib/portfolio";

// Dashboard side of the portfolio template: upload work, edit a caption, hide a
// project or remove it. Each action saves immediately, so the creator's page is
// updated the moment they press the button rather than waiting for Save Changes.
export default function PortfolioManager({ profileId, initialAdd = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(initialAdd);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const load = async () => {
    if (!profileId) return;
    const list = await base44.entities.PortfolioItem.filter({ profile_id: profileId }, "-created_date", 100);
    setItems(list || []);
  };

  useEffect(() => {
    load().catch(() => setError("Your portfolio could not be loaded.")).finally(() => setLoading(false));
  }, [profileId]);

  const run = async (action, successMessage) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
      if (successMessage) toast({ title: successMessage });
      return true;
    } catch (e) {
      setError(e.response?.data?.error || "That change did not save. Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const create = async (draft) => {
    const me = await base44.auth.me().catch(() => null);
    if (!me?.id) {
      setError("Please sign in again to add work.");
      return;
    }
    const saved = await run(() => base44.entities.PortfolioItem.create({ ...draft, profile_id: profileId, owner_id: me.id }), "Project added");
    if (saved) setAdding(false);
  };

  // Optimistic: the row changes on screen first, then the server call runs. On
  // failure the previous list comes back with a toast.
  const update = async (id, patch) => {
    const previous = items;
    setItems((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
    setBusy(true);
    setError("");
    try {
      const saved = await base44.entities.PortfolioItem.update(id, patch);
      setItems((list) => list.map((item) => (item.id === id ? { ...item, ...patch, ...(saved || {}) } : item)));
      setEditingId(null);
      toast({ title: "Project updated" });
    } catch (e) {
      setItems(previous);
      setError(e.response?.data?.error || "That change did not save. Please try again.");
      toast({ title: "Project wasn't updated", description: "Your previous details were restored.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    const previous = items;
    setItems((list) => list.filter((item) => item.id !== id));
    setBusy(true);
    setError("");
    try {
      await base44.entities.PortfolioItem.delete(id);
      toast({ title: "Project removed" });
    } catch (e) {
      setItems(previous);
      setError(e.response?.data?.error || "That change did not save. Please try again.");
      toast({ title: "Project wasn't removed", description: "It is back in your portfolio.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const atLimit = items.length >= MAX_PROJECTS;

  return (
    <section aria-labelledby="portfolio-manager-title" className="space-y-4 border-t border-white/10 pt-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id="portfolio-manager-title" className="font-serif text-xl">Creator portfolio</h3>
          <p className="mt-1 text-xs text-white/50">
            Up to {MAX_PROJECTS} projects. Each one shows a photo, a title and an optional link — newest first on your page.
          </p>
        </div>
        {!adding && (
          <Button type="button" size="sm" disabled={busy || loading || atLimit} onClick={() => { setAdding(true); setEditingId(null); }} className="rounded-lg bg-white/10 text-white hover:bg-white/20">
            <Plus className="mr-1.5 h-4 w-4" /> Add project
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
      ) : (
        <>
          {adding && !atLimit && <PortfolioItemForm saving={busy} onSubmit={create} onCancel={() => setAdding(false)} />}
          {atLimit && <p className="text-xs text-white/40">You have reached {MAX_PROJECTS} projects. Remove one to add another.</p>}

          {items.length === 0 && !adding ? (
            <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-sm text-white/50">
              No projects yet. Upload your latest work to start the showcase.
            </div>
          ) : (
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item.id} className="rounded-xl border border-white/10 bg-white/[0.03]">
                  {editingId === item.id ? (
                    <div className="p-3">
                      <PortfolioItemForm initial={item} saving={busy} onSubmit={(draft) => update(item.id, draft)} onCancel={() => setEditingId(null)} />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-3">
                      <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-white/5">
                        <Image src={item.image_url} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{item.title}</p>
                        <p className="truncate text-[11px] text-white/45">
                          {[item.category, item.project_date, item.visible === false ? "Hidden" : "Live"].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button type="button" disabled={busy} onClick={() => update(item.id, { visible: item.visible === false })} aria-label={item.visible === false ? `Show ${item.title}` : `Hide ${item.title}`} className="grid h-9 w-9 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
                          {item.visible === false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button type="button" disabled={busy} onClick={() => { setEditingId(item.id); setAdding(false); }} aria-label={`Edit ${item.title}`} className="grid h-9 w-9 place-items-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button type="button" disabled={busy} onClick={() => remove(item.id)} aria-label={`Remove ${item.title}`} className="grid h-9 w-9 place-items-center rounded-lg text-rose-300/80 hover:bg-rose-500/10 hover:text-rose-200">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
    </section>
  );
}