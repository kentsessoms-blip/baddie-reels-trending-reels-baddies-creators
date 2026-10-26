import React from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import VibesInboxList from "@/components/vibes/feed/VibesInboxList";

// The conversation half of the inbox: one row per thread, newest first, with the
// open one marked. The rows themselves are the same component the sheet uses, so
// an inbox row can never show something a thread then refuses.
export default function VibesInboxListPane({ inbox, activeId, onOpen, onLoadMore, loadingMore = false }) {
  // The list arrives one page at a time; while the server still holds an older
  // page the pane offers it, so a long history is never a dead end.
  const hasMore = !!inbox?.cursor;
  return (
    <section className="vi-pane vi-list-pane" aria-label="Conversations">
      <h2 className="vi-pane-title">Conversations</h2>
      <div className="vi-list-scroll">
        {inbox
          ? <VibesInboxList items={inbox.items} activeId={activeId} onOpen={onOpen} />
          : <div className="vi-loading"><Loader2 className="h-5 w-5 animate-spin" /></div>}
        {hasMore
          ? <button type="button" className="vi-more" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp />}
              <span>{loadingMore ? "Loading" : "Load earlier conversations"}</span>
            </button>
          : null}
      </div>
    </section>
  );
}