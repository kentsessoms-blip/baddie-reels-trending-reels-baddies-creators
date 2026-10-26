import React, { useState } from "react";
import { Loader2, Send } from "lucide-react";

// One conversation. The composer only appears when the follower rule is met, so
// an ineligible member is never invited to type something the server will refuse.
export default function VibesConversationThread({ messages, user, canReply, sending, onSend, notice, header }) {
  const [draft, setDraft] = useState("");

  const submit = async () => {
    const sent = await onSend(draft);
    if (sent) setDraft("");
  };

  return (
    <>
      <div className="vf-thread" role="log" aria-label="Conversation">
        {header}
        {!messages?.length
          ? <p className="vf-thread-empty">No messages yet. Say hi.</p>
          : messages.map((message) => (
            <div
              key={message.id}
              className={message.sender_user_id === user?.id ? "vf-bubble vf-bubble-mine" : "vf-bubble vf-bubble-theirs"}
            >
              {message.body}
            </div>
          ))}
      </div>
      {notice}
      {canReply ? (
        <div className="vf-composer">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={2000}
            rows={1}
            placeholder="Write a message"
            aria-label="Write a message"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
          />
          <button type="button" className="vf-primary" onClick={submit} disabled={sending || !draft.trim()}>
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Send</span>
          </button>
        </div>
      ) : null}
    </>
  );
}