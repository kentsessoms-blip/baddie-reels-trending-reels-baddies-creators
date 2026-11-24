import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, FolderPlus, Loader2, Pencil, Trash2, X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";
import useSavedVibes, { savedCall } from "@/components/vibes/saved/useSavedVibes";

const COPY = {
  name_required: "Give the collection a name first.",
  name_taken: "You already have a collection with that name.",
  collection_limit: "You have reached the collection limit. Remove one to add another.",
};

const when = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

// The member's own saved vibes, grouped into the collections they created.
// Only ever rendered for the profile's owner.
export default function ProfileSavedTab({ theme = "#ec4899", dark = true }) {
  const [collectionId, setCollectionId] = useState("");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [renaming, setRenaming] = useState(false);
  const [busy, setBusy] = useState(false);
  const feed = useSavedVibes(collectionId, true);

  const collections = feed.collections || [];
  const active = collections.find((collection) => collection.id === collectionId) || null;
  const surface = dark ? "bg-white/[0.055] border-white/10" : "bg-white border-black/[0.07]";
  const muted = dark ? "text-white/45" : "text-neutral-500";

  const run = async (payload, message) => {
    setBusy(true);
    try {
      const result = await savedCall(payload);
      if (result?.error) throw new Error(result.error);
      await feed.refetch();
      if (message) toast({ title: message });
      return result;
    } catch (error) {
      toast({
        title: "That didn't work",
        description: COPY[error?.message] || "Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setBusy(false);
    }
  };

  const createCollection = async (event) => {
    event.preventDefault();
    const created = await run({ action: "create_collection", name }, "Collection created");
    if (created?.collection) {
      setName("");
      setCreating(false);
      setCollectionId(created.collection.id);
    }
  };

  const renameCollection = async (event) => {
    event.preventDefault();
    if (!active) return;
    const renamed = await run({ action: "rename_collection", collection_id: active.id, name }, "Collection renamed");
    if (renamed) {
      setName("");
      setRenaming(false);
    }
  };

  const deleteCollection = async () => {
    if (!active) return;
    const removed = await run({ action: "delete_collection", collection_id: active.id }, "Collection removed");
    if (removed) setCollectionId("");
  };

  return <section aria-label="Saved Baddie Reels">
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className={`flex items-center gap-2 text-lg font-bold ${dark ? "text-white" : "text-neutral-900"}`}>
          <Bookmark className="h-4 w-4" aria-hidden="true" /> Saved
        </h2>
        <p className={`mt-0.5 text-xs ${muted}`}>
          {feed.isPending ? "Loading your saves…" : `${feed.total} saved vibe${feed.total === 1 ? "" : "s"}`}
        </p>
      </div>
      <button
        type="button"
        onClick={() => { setCreating((open) => !open); setRenaming(false); setName(""); }}
        className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition ${dark ? "border-white/20 text-white/85 hover:bg-white/10" : "border-black/10 text-neutral-700 hover:bg-black/5"}`}
      >
        <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" /> New collection
      </button>
    </div>

    {/* Collections. "All saved" is the ungrouped bucket every save lands in
        until the member moves it somewhere of their own. */}
    <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Collections">
      {[{ id: "", name: "All saved", count: feed.ungrouped }, ...collections].map((collection) => {
        const selected = collectionId === collection.id;
        return <button
          key={collection.id || "all"}
          type="button"
          aria-pressed={selected}
          onClick={() => { setCollectionId(collection.id); setRenaming(false); setName(""); }}
          className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${selected ? "border-transparent text-white" : dark ? "border-white/15 text-white/70 hover:text-white" : "border-black/10 text-neutral-600 hover:text-neutral-900"}`}
          style={selected ? { background: theme } : undefined}
        >
          {collection.name}
          <span className="ml-1.5 opacity-65">{collection.count}</span>
        </button>;
      })}
    </div>

    {active && !renaming && <div className="mt-2 flex gap-2">
      <button type="button" disabled={busy} onClick={() => { setRenaming(true); setName(active.name); }} className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold ${dark ? "border-white/15 text-white/70" : "border-black/10 text-neutral-600"}`}>
        <Pencil className="h-3 w-3" aria-hidden="true" /> Rename
      </button>
      <button type="button" disabled={busy} onClick={deleteCollection} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rose-400/40 px-3 text-[11px] font-semibold text-rose-300">
        <Trash2 className="h-3 w-3" aria-hidden="true" /> Delete collection
      </button>
    </div>}

    {(creating || renaming) && <form onSubmit={renaming ? renameCollection : createCollection} className={`mt-3 rounded-2xl border p-3 ${surface}`}>
      <label htmlFor="collection-name" className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-60">
        {renaming ? "Rename collection" : "New collection name"}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="collection-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          placeholder="Summer looks"
          className={`min-h-11 min-w-0 flex-1 rounded-xl border px-3 text-sm outline-none ${dark ? "border-white/15 bg-black/30 text-white placeholder:text-white/30" : "border-black/10 bg-white text-neutral-900"}`}
        />
        <button type="submit" disabled={busy || !name.trim()} className="min-h-11 rounded-xl px-4 text-sm font-bold text-white disabled:opacity-50" style={{ background: theme }}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : "Save"}
        </button>
        <button type="button" onClick={() => { setCreating(false); setRenaming(false); setName(""); }} aria-label="Cancel" className={`grid min-h-11 w-11 place-items-center rounded-xl border ${dark ? "border-white/15 text-white/60" : "border-black/10 text-neutral-500"}`}>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>}

    {feed.isError ? <p role="alert" className={`mt-6 rounded-2xl border py-8 text-center text-sm ${surface} ${muted}`}>
      We couldn't load your saves. <button type="button" className="underline" onClick={() => feed.refetch()}>Try again</button>
    </p>
    : feed.isPending ? <div className="grid place-items-center py-12" role="status"><Loader2 className="h-5 w-5 animate-spin opacity-60" aria-hidden="true" /><span className="sr-only">Loading saves</span></div>
    : feed.items.length === 0 ? <div className={`mt-6 rounded-2xl border px-5 py-10 text-center ${surface}`}>
      <Bookmark className={`mx-auto h-6 w-6 ${dark ? "text-white/30" : "text-neutral-300"}`} aria-hidden="true" />
      <p className={`mt-3 text-sm font-semibold ${dark ? "text-white/80" : "text-neutral-700"}`}>
        {collectionId ? "Nothing in this collection yet" : "No saved vibes yet"}
      </p>
      <p className={`mt-1 text-xs leading-relaxed ${muted}`}>
        {collectionId
          ? "Open a saved vibe and move it here, or save something new from Baddie Reels."
          : "Tap the bookmark on any vibe in Baddie Reels to keep it here."}
      </p>
      <Link to="/vibes" className="mt-4 inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold text-white" style={{ background: theme }}>
        Browse Baddie Reels
      </Link>
    </div>
    : <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {feed.items.map((item) => <li key={`${item.vibe_id}-${item.saved_at}`} className={`overflow-hidden rounded-2xl border ${surface}`}>
        <div className="relative aspect-[9/14] w-full overflow-hidden bg-black/40">
          {item.thumbnail
            ? <Image src={item.thumbnail} alt="" className="h-full w-full" fittingType="fill" />
            : <div className="grid h-full w-full place-items-center bg-gradient-to-b from-white/10 to-transparent" aria-hidden="true"><Bookmark className="h-5 w-5 opacity-40" /></div>}
          {!item.available && <span className="absolute inset-x-0 bottom-0 bg-black/75 px-2 py-1 text-[10px] font-semibold text-white/80">No longer public</span>}
        </div>
        <div className="p-2.5">
          <p className={`truncate text-xs font-semibold ${dark ? "text-white" : "text-neutral-900"}`}>{item.title || "Saved vibe"}</p>
          <p className={`mt-0.5 truncate text-[11px] ${muted}`}>
            {item.creator_username ? `@${item.creator_username}` : "Baddie Reels"}{item.saved_at ? ` · ${when(item.saved_at)}` : ""}
          </p>
          <div className="mt-2 flex items-center gap-1.5">
            {item.available && <Link to={`/vibe/${item.vibe_id}`} className={`inline-flex min-h-9 flex-1 items-center justify-center rounded-full border text-[11px] font-bold ${dark ? "border-white/20 text-white/85" : "border-black/10 text-neutral-700"}`}>
              Open
            </Link>}
            <button
              type="button"
              disabled={busy}
              onClick={() => run({ action: "unsave", vibe_id: item.vibe_id }, "Removed from saved")}
              aria-label={`Remove ${item.title || "this vibe"} from saved`}
              className={`grid min-h-9 w-9 place-items-center rounded-full border ${dark ? "border-white/20 text-white/70" : "border-black/10 text-neutral-500"}`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          {/* Moving a save is how a vibe reaches a named collection. */}
          <label className="mt-2 block">
            <span className="sr-only">Move to collection</span>
            <select
              value={item.collection_id || ""}
              disabled={busy}
              onChange={(event) => run({ action: "assign", vibe_id: item.vibe_id, collection_id: event.target.value }, "Moved")}
              className={`min-h-9 w-full rounded-lg border px-2 text-[11px] ${dark ? "border-white/15 bg-black/40 text-white" : "border-black/10 bg-white text-neutral-800"}`}
            >
              <option value="">All saved</option>
              {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
            </select>
          </label>
        </div>
      </li>)}
    </ul>}

    {feed.hasNextPage && <button type="button" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()} className={`mt-4 min-h-11 w-full rounded-full border text-sm font-semibold ${dark ? "border-white/20 text-white/80" : "border-black/10 text-neutral-700"}`}>
      {feed.isFetchingNextPage ? "Loading…" : "Load more"}
    </button>}
  </section>;
}