import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import useVibesMessages from "@/components/vibes/feed/useVibesMessages";
import VibesConversationThread from "@/components/vibes/feed/VibesConversationThread";
import "@/components/vibes/feed/VibesFeed.css";

export default function AdminMemberMessageDialog({ member, onClose }) {
  const { user } = useAuth();
  const messages = useVibesMessages(user, false);
  useEffect(() => { if (user?.id) messages.openAdminTarget(member.id); }, [user?.id, member.id, messages.openAdminTarget]);
  const state = messages.state;
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="dark max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto border-vibes-paper/20 bg-vibes-surface text-vibes-paper">
      <DialogTitle className="pr-6 text-vibes-paper">Message {state?.other?.display_name || member.name || member.username || "member"}</DialogTitle>
      <DialogDescription className="text-vibes-paper/70">Private admin conversation. Members can read and reply from their inbox.</DialogDescription>
      {member.username && <Link to={`/${encodeURIComponent(member.username)}`} target="_blank" rel="noopener noreferrer" className="text-sm text-vibes-pink underline">View @{member.username}'s profile</Link>}
      {messages.error && <p role="alert" className="text-sm text-vibes-pink">{messages.error}</p>}
      {messages.loading ? <div role="status" className="flex justify-center gap-2 py-8"><Loader2 className="h-5 w-5 animate-spin" /><span>Loading conversation</span></div> : state ? <VibesConversationThread
        messages={state.messages} user={user} canReply={state.canReply} sending={messages.sending} onSend={messages.send}
        header={messages.hasEarlier ? <button type="button" className="vf-pill" disabled={messages.loadingEarlier} onClick={messages.loadEarlier}>{messages.loadingEarlier ? "Loading…" : "Load earlier messages"}</button> : null}
      /> : <button type="button" className="vf-pill" onClick={() => messages.openAdminTarget(member.id)}>Try again</button>}
      {state?.conversation?.id && <Link to={`/messages?thread=${encodeURIComponent(state.conversation.id)}`} className="text-sm text-vibes-pink underline">Open in inbox</Link>}
    </DialogContent>
  </Dialog>;
}