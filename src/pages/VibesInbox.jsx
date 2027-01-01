import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { BaddieMenuTrigger } from "@/components/reelstv/shell/BaddieMenuContext";
import useVibesMessages from "@/components/vibes/feed/useVibesMessages";
import VibesInboxListPane from "@/components/vibes/inbox/VibesInboxListPane";
import MemberAvatarRail from "@/components/profile/rail/MemberAvatarRail";
import VibesInboxThreadPane from "@/components/vibes/inbox/VibesInboxThreadPane";
import "@/components/vibes/feed/VibesFeed.css";
import "@/components/vibes/inbox/vibes-inbox.css";

// The BaddieVibes inbox: one screen for a creator's whole message history, with
// the conversation list beside the open thread so a reply is a tap and Return
// away. Every rule about who may message whom stays on the server — this screen
// only presents what manageMessages already allows the signed-in member.
export default function VibesInbox() {
  const { user } = useAuth();
  const messages = useVibesMessages(user, true);
  const openedFromLink = useRef(false);

  // ?thread=<id> — the alert email links straight to one conversation.
  const linkedThread = new URLSearchParams(window.location.search).get("thread") || "";
  useEffect(() => {
    if (!user || !linkedThread || openedFromLink.current) return;
    openedFromLink.current = true;
    messages.openThread(linkedThread);
  }, [user?.id, linkedThread]);

  // Opening a thread marks it read on the server, so the list is re-read after it
  // to clear the unread dot instead of leaving the row looking untouched.
  const openConversation = async (conversationId) => {
    await messages.openThread(conversationId);
    messages.loadInbox();
  };

  const unread = messages.inbox?.unread || 0;
  const openId = messages.state?.conversation?.id || "";

  return (
    <main className="vi-page" data-thread={messages.state ? "1" : "0"}>
      <header className="vi-head">
        <Link to="/vibes" className="vi-back"><ArrowLeft /> Vibes</Link>
        <div className="vi-head-copy">
          <h1 className="vi-title">Inbox</h1>
          <p className={unread > 0 ? "vi-sub vi-sub-unread" : "vi-sub"}>
            {unread > 0 ? `${unread} unread` : "Private messages with your followers"}
          </p>
        </div>
        <div className="ml-auto shrink-0"><BaddieMenuTrigger /></div>
      </header>
      <MemberAvatarRail />
      <div className="vi-grid">
        <VibesInboxListPane
          inbox={messages.inbox}
          activeId={openId}
          onOpen={openConversation}
          onLoadMore={messages.loadMoreInbox}
          loadingMore={messages.loadingMore}
        />
        <VibesInboxThreadPane
          state={messages.state}
          loading={messages.loading}
          error={messages.error}
          user={user}
          sending={messages.sending}
          onSend={messages.send}
          onBack={messages.closeThread}
          onLoadEarlier={messages.loadEarlier}
          hasEarlier={messages.hasEarlier}
          loadingEarlier={messages.loadingEarlier}
          blocking={messages.blocking}
          onSetBlocked={messages.setBlocked}
        />
      </div>
    </main>
  );
}