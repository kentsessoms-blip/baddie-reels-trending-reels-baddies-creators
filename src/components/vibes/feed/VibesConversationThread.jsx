import React, { useEffect, useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";

// A history reads properly with times on it: every bubble carries the clock time,
// and a quiet separator marks where one day ends and the next begins.
const timeOf = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(date);
};

const dayOf = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toDateString();
};

const dayLabel = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  }).format(date);
};

// One conversation. The composer only appears when the follower rule is met, so
// an ineligible member is never invited to type something the server will refuse.
export default function VibesConversationThread({ messages, user, canReply, sending, onSend, notice, header }) {
  const [draft, setDraft] = useState("");
  const logRef = useRef(null);
  // A conversation opens on its newest message, which is where a reply belongs.
  // Keyed to the last message id alone, so loading older messages in above it
  // never yanks the reader back down to the bottom.
  const newestId = messages?.length ? messages[messages.length - 1].id : "";
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [newestId]);

  const submit = async () => {
    const sent = await onSend(draft);
    if (sent) setDraft("");
  };

  return (
    <>
      <div className="vf-thread" role="log" aria-label="Conversation" ref={logRef}>
        {header}
        {!messages?.length
          ? <p className="vf-thread-empty">No messages yet. Say hi.</p>
          : messages.map((message, index) => {
            const mine = message.sender_user_id === user?.id;
            const day = dayOf(message.created_date) !== dayOf(messages[index - 1]?.created_date) ? dayLabel(message.created_date) : "";
            return (
              <React.Fragment key={message.id}>
                {day ? <p className="vf-thread-day">{day}</p> : null}
                <div className={mine ? "vf-bubble vf-bubble-mine" : "vf-bubble vf-bubble-theirs"}>
                  <p className="vf-bubble-body">{message.body}</p>
                  <time className="vf-bubble-time" dateTime={message.created_date}>{timeOf(message.created_date)}</time>
                </div>
              </React.Fragment>
            );
          })}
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