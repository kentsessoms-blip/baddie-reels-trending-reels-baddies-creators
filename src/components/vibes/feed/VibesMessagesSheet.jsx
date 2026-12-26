import React, { useEffect, useRef } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import useVibesMessages from "@/components/vibes/feed/useVibesMessages";
import VibesInboxList from "@/components/vibes/feed/VibesInboxList";
import VibesConversationThread from "@/components/vibes/feed/VibesConversationThread";
import BlockMemberButton from "@/components/vibes/feed/BlockMemberButton";

// The BaddieVibes inbox. Opens on the conversation list, on one thread (from an
// activity alert or an email link), or on a creator's profile to start a new
// conversation.
export default function VibesMessagesSheet({ open, onClose, user, initialConversationId = "", target = null }) {
  const messages = useVibesMessages(user, open);
  const opened = useRef("");

  useEffect(() => {
    if (!open) {
      opened.current = "";
      messages.closeThread();
      return;
    }
    const key = initialConversationId
      ? `thread:${initialConversationId}`
      : target?.profile_id ? `target:${target.profile_id}` : "inbox";
    if (opened.current === key) return;
    opened.current = key;
    if (initialConversationId) messages.openThread(initialConversationId);
    else if (target) messages.openTarget(target);
    else messages.closeThread();
  }, [open, initialConversationId, target?.profile_id]);

  const inThread = !!messages.state;
  const name = messages.state?.other?.display_name || (target?.username ? `@${target.username}` : "this creator");

  return (
    <Sheet open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <SheetContent side="bottom" className="vf-sheet">
        <SheetTitle className="text-vibes-paper">Messages</SheetTitle>
        <SheetDescription className="mt-2 text-vibes-paper/60">
          Private conversations between creators and their followers.
        </SheetDescription>

        {inThread ? (
          <>
            <div className="vf-thread-head">
              <button type="button" className="vf-thread-back" onClick={messages.closeThread}>
                <ArrowLeft className="h-4 w-4" /> Inbox
              </button>
              <span className="vf-thread-who">{name}</span>
              {messages.state.conversation?.id && messages.state.other?.user_id ? (
                <BlockMemberButton className="vf-thread-back ml-auto" name={name} blocked={messages.state.blockedByMe} busy={messages.blocking} onChange={messages.setBlocked} />
              ) : null}
            </div>
            {messages.error ? <p className="vf-thread-error" role="alert">{messages.error}</p> : null}
            <VibesConversationThread
              messages={messages.state.messages}
              user={user}
              canReply={messages.state.canReply}
              sending={messages.sending}
              onSend={messages.send}
              notice={messages.state.target && !messages.state.canReply ? (
                <div className="vf-notice">
                  <p>Messages are followers only. Follow {name}, then send your first message.</p>
                  <button type="button" className="vf-primary" onClick={messages.followTarget}>
                    Follow {name}
                  </button>
                </div>
              ) : messages.state.blockedByMe ? (
                <div className="vf-notice"><p>You blocked {name}. Unblock to message each other again.</p></div>
              ) : null}
            />
          </>
        ) : messages.inbox ? (
          <VibesInboxList items={messages.inbox.items} onOpen={messages.openThread} />
        ) : (
          <div className="vf-thread-loading"><Loader2 className="h-5 w-5 animate-spin" /></div>
        )}
      </SheetContent>
    </Sheet>
  );
}