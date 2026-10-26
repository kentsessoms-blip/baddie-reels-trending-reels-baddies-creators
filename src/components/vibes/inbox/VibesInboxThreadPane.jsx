import React from "react";
import { ArrowLeft, Loader2, MessageCircle } from "lucide-react";
import VibesConversationThread from "@/components/vibes/feed/VibesConversationThread";

// The open conversation: who it is with, the history, and the composer pinned
// under it. The composer is only offered when the server says the follow rule is
// met, so nobody is invited to type a message that would be refused.
export default function VibesInboxThreadPane({ state, loading, error, user, sending, onSend, onBack }) {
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
        <div className="vi-thread-who">
          <span className="vi-thread-name">{name}</span>
          {other.username ? <span className="vi-thread-handle">@{other.username}</span> : null}
        </div>
      </div>
      <div className="vi-thread-body">
        {error ? <p className="vi-alert" role="alert">{error}</p> : null}
        {loading && !state.messages?.length
          ? <div className="vi-loading"><Loader2 className="h-5 w-5 animate-spin" /></div>
          : <VibesConversationThread
              messages={state.messages}
              user={user}
              canReply={state.canReply}
              sending={sending}
              onSend={onSend}
              notice={state.canReply ? null : (
                <div className="vf-notice">
                  <p>Messaging is followers only, so replies are closed in this conversation for now.</p>
                </div>
              )}
            />}
      </div>
    </section>
  );
}