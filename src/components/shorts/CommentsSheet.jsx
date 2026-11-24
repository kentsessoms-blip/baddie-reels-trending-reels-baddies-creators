import React, { useEffect, useState } from "react";
import { Loader2, Send, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { shortsCall } from "@/lib/shorts";

// Comments sheet. Commenting OFF and comment bans are enforced server-side;
// this only reflects the returned `can_comment` flag.
export default function CommentsSheet({ short, open, onClose, onCountChange }) {
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [enabled, setEnabled] = useState(short.comments_enabled !== false);
  const [canComment, setCanComment] = useState(true);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [body, setBody] = useState("");
  const [error, setError] = useState(null);

  const load = async (nextCursor, replace) => {
    setLoading(true);
    try {
      const data = await shortsCall("getShortComments", { short_id: short.id, cursor: nextCursor || undefined, limit: 20 });
      setItems((prev) => (replace ? data.items || [] : [...prev, ...(data.items || [])]));
      setCursor(data.next_cursor || null);
      setHasMore(!!data.has_more);
      setEnabled(data.comments_enabled !== false);
      setCanComment(data.can_comment !== false);
      if (replace) onCountChange?.(short.counts?.comments ?? items.length);
    } catch {
      setError("Comments couldn't load.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setError(null);
      load(null, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, short.id]);

  const submit = async () => {
    const text = body.trim();
    if (!text || posting) return;
    setPosting(true);
    setError(null);
    try {
      const data = await shortsCall("shortCommentAction", { action: "create", short_id: short.id, body: text });
      setItems((prev) => [data.comment, ...prev]);
      setBody("");
      onCountChange?.((short.counts?.comments || 0) + 1);
    } catch (e) {
      setError(e?.response?.data?.error === "commenting_disabled_for_account" ? "Commenting is turned off on your account." : "That comment didn't post.");
    } finally {
      setPosting(false);
    }
  };

  const remove = async (id) => {
    try {
      await shortsCall("shortCommentAction", { action: "delete", comment_id: id });
      setItems((prev) => prev.filter((c) => c.id !== id));
    } catch {
      setError("That comment couldn't be removed.");
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="bottom" className="h-[72vh] rounded-t-3xl border-white/10 bg-[#12121a] p-0 text-white">
        <SheetHeader className="border-b border-white/10 px-4 py-3">
          <SheetTitle className="text-sm font-bold text-white">Comments</SheetTitle>
        </SheetHeader>

        <div className="h-[calc(72vh-8.5rem)] overflow-y-auto px-4 py-3">
          {loading && !items.length ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
          ) : !enabled ? (
            <p className="py-8 text-center text-sm text-white/50">Comments are turned off for this Baddie Reel.</p>
          ) : items.length ? (
            <ul className="space-y-3">
              {items.map((c) => (
                <li key={c.id} className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-white/90">@{c.author?.username || "member"}</p>
                    <p className="text-[13px] leading-snug text-white/80">{c.body}</p>
                  </div>
                  {c.can_delete && (
                    <button type="button" onClick={() => remove(c.id)} aria-label="Delete comment" className="p-1 text-white/40 hover:text-fuchsia-300">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </li>
              ))}
              {hasMore && (
                <li className="pt-2 text-center">
                  <button type="button" onClick={() => load(cursor, false)} className="text-xs font-semibold text-fuchsia-300">
                    Load more
                  </button>
                </li>
              )}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-white/50">No comments yet.</p>
          )}
        </div>

        <div className="border-t border-white/10 px-3 py-3">
          {error && <p className="mb-2 text-[11px] text-rose-300">{error}</p>}
          <div className="flex items-center gap-2">
            <input
              value={body}
              onChange={(e) => setBody(e.target.value.slice(0, 1000))}
              disabled={!canComment || !enabled || posting}
              placeholder={canComment && enabled ? "Add a comment…" : "Commenting is off"}
              className="min-h-[44px] flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white placeholder:text-white/40 focus:border-fuchsia-400/60 focus:outline-none disabled:opacity-50"
              onKeyDown={(e) => e.key === "Enter" && submit()}
            />
            <button
              type="button"
              onClick={submit}
              disabled={!canComment || !enabled || posting || !body.trim()}
              aria-label="Post comment"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-fuchsia-500 text-white disabled:opacity-40"
            >
              {posting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}