import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUp, Loader2, MessageCircle } from "lucide-react";
import { Image } from "@/components/ui/image";
import VibesConversationThread from "@/components/vibes/feed/VibesConversationThread";
import BlockMemberButton from "@/components/vibes/feed/BlockMemberButton";

// The open conversation: who it is with, the whole history, and the composer
// pinned under it. The composer is only offered when the server says the follow
// rule is met, so nobody is invited to type a message that would be refused.
export default function VibesInboxThreadPane({ state, loading, error, user, sending, onSend, onBack, onLoadEarlier, hasEarlier, loadingEarlier, blocking, onSetBlocked }) {
  const bodyRef = useRef(null);
  // Prepending older messages would otherwise leave the reader looking at a
  // different part of the history, so the log's position is held across the load.
  const loadEarlier = async () => {
    const log = bodyRef.current?.querySelector(".vf-thread");
    const before = log ? { top: log.scrollTop, height: log.scrollHeight } : null;
    await onLoadEarlier?.();
    if (!log || !before) return;
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight - before.height + before.top; });
  };
  if (!state) {
    return (
      <section className="vi-pane vi-thread-pane" aria-label="Conversation">
        <div className="vi-empty">
          <MessageCircle />
          <p>Pick a conversation to read the history and reply.</p>
        </div>
      </section>
    );
  }
  const other = state.other || {};
  const name = other.display_name || "A Baddie";
  return (
    <section className="vi-pane vi-thread-pane" aria-label={`Conversation with ${name}`}>
      <div className="vi-thread-head">
        <button type="button" className="vi-thread-back" onClick={onBack}>
          <ArrowLeft /> Inbox
        </button>
        <span className="vi-thread-avatar">
          {other.photo_url
            ? <Image src={other.photo_url} alt={name} className="h-full w-full" fittingType="fill" />
            : <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>}
        </span>
        <div className="vi-thread-who">
          {other.username
            ? <Link to={`/${encodeURIComponent(other.username)}`} className="vi-thread-name">{name}</Link>
            : <span className="vi-thread-name">{name}</span>}
          {other.username ? <span className="vi-thread-handle">@{other.username}</span> : null}
        </div>
        {state.conversation?.id && other.user_id ? (
          <BlockMemberButton className="vi-thread-block" name={name} blocked={state.blockedByMe} busy={blocking} onChange={onSetBlocked} />
        ) : null}
      </div>
      <div className="vi-thread-body" ref={bodyRef}>
        {error ? <p className="vi-alert" role="alert">{error}</p> : null}
        {loading && !state.messages?.length
          ? <div className="vi-loading"><Loader2 className="h-5 w-5 animate-spin" /></div>
          : <VibesConversationThread
              messages={state.messages}
              user={user}
              canReply={state.canReply}
              sending={sending}
              onSend={onSend}
              header={hasEarlier ? (
                <button type="button" className="vi-more vi-thread-more" onClick={loadEarlier} disabled={loadingEarlier}>
                  {loadingEarlier ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp />}
                  <span>{loadingEarlier ? "Loading" : "Load earlier messages"}</span>
                </button>
              ) : null}
              notice={state.canReply ? null : (
                <div className="vf-notice">
                  <p>{state.blockedByMe ? `You blocked ${name}. Unblock to message each other again.` : "Messaging is followers only, so replies are closed in this conversation for now."}</p>
                </div>
              )}
            />}
      </div>
    </section>
  );
}