import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

// Client state for the BaddieVibes inbox: the caller's conversations, one open
// thread, and sending. Every rule about who may message whom is decided by the
// server; this only presents what it allows. Nothing here reads another member's
// records: an inbox and a thread are both asked for as the signed-in user.

const ERROR_COPY = {
  not_following: "Messages are followers only. Follow this creator, then send again.",
  messaging_closed: "Messages are closed between you and this member.",
  cannot_message_self: "You can't message yourself.",
  not_a_participant: "This conversation isn't yours.",
  conversation_not_found: "That conversation is no longer available.",
  profile_not_found: "That profile is no longer available.",
  empty_message: "Write something first.",
  not_signed_in: "Sign in to send messages.",
  admin_required: "Only admins can start member messages here.",
  member_not_found: "This member is no longer available.",
};

export const messageErrorCopy = (code) => ERROR_COPY[code] || "That didn't send. Please try again.";

/** One idempotency token per send attempt, so a retry cannot post twice. */
export function newMessageToken() {
  return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function useVibesMessages(user, open) {
  const [inbox, setInbox] = useState(null);
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingEarlier, setLoadingEarlier] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [error, setError] = useState("");

  const loadInbox = useCallback(async () => {
    if (!user) {
      setInbox({ items: [], unread: 0, cursor: "" });
      return;
    }
    try {
      const res = await base44.functions.invoke("manageMessages", { action: "inbox" });
      const data = res?.data ?? res;
      setInbox({ items: data?.items || [], unread: data?.unread || 0, cursor: data?.next_cursor || "" });
    } catch {
      setInbox({ items: [], unread: 0, cursor: "" });
    }
  }, [user?.id]);

  // The rest of the history, one page at a time: the newest conversations show
  // first and the older ones are asked for only when the creator wants them.
  const loadMoreInbox = useCallback(async () => {
    const cursor = inbox?.cursor;
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await base44.functions.invoke("manageMessages", { action: "inbox", cursor });
      const data = res?.data ?? res;
      setInbox((prev) => (prev ? {
        items: [...prev.items, ...(data?.items || [])],
        unread: data?.unread ?? prev.unread,
        cursor: data?.next_cursor || "",
      } : prev));
    } catch {
      // The button stays in place, so the page can be asked for again.
    } finally {
      setLoadingMore(false);
    }
  }, [inbox?.cursor, loadingMore]);

  useEffect(() => {
    if (open) loadInbox();
  }, [open, loadInbox]);

  useEffect(() => {
    if (!open) return;
    const refresh = (event) => event.detail.waitUntil(loadInbox());
    window.addEventListener("mobile-pull-refresh", refresh);
    return () => window.removeEventListener("mobile-pull-refresh", refresh);
  }, [open, loadInbox]);

  const closeThread = useCallback(() => {
    setState(null);
    setError("");
  }, []);

  const openThread = useCallback(async (conversationId) => {
    setError("");
    setLoading(true);
    setState({ conversation: { id: conversationId }, other: null, messages: [], canReply: true, target: null, earlier_cursor: "" });
    try {
      const res = await base44.functions.invoke("manageMessages", { action: "thread", conversation_id: conversationId });
      const data = res?.data ?? res;
      if (data?.error) throw new Error(data.error);
      setState({ conversation: data.conversation, other: data.other, messages: data.messages || [], canReply: !!data.can_reply, blockedByMe: !!data.blocked_by_me, target: null, earlier_cursor: data?.next_cursor || "" });
    } catch (e) {
      setError(messageErrorCopy(e?.response?.data?.error || e?.message));
      setState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const conversationId = state?.conversation?.id;
    if (!open || !conversationId) return;
    const refresh = (event) => event.detail.waitUntil(openThread(conversationId));
    window.addEventListener("mobile-pull-refresh", refresh);
    return () => window.removeEventListener("mobile-pull-refresh", refresh);
  }, [open, state?.conversation?.id, openThread]);

  // The page of history before the one on screen, prepended so a conversation
  // reads continuously from its first message to its last.
  const loadEarlier = useCallback(async () => {
    const conversationId = state?.conversation?.id;
    const cursor = state?.earlier_cursor;
    if (!conversationId || !cursor || loadingEarlier) return;
    setLoadingEarlier(true);
    try {
      const res = await base44.functions.invoke("manageMessages", { action: "thread", conversation_id: conversationId, cursor });
      const data = res?.data ?? res;
      setState((prev) => (prev ? {
        ...prev,
        messages: [...(data?.messages || []), ...prev.messages],
        earlier_cursor: data?.next_cursor || "",
      } : prev));
    } catch {
      // Leave the earlier history unloaded; the button remains to try again.
    } finally {
      setLoadingEarlier(false);
    }
  }, [state?.conversation?.id, state?.earlier_cursor, loadingEarlier]);

  // Opening from a creator's profile: the thread does not exist until the first
  // message is sent, so this shows an empty composer and asks the server whether
  // this member is already a follower.
  const openTarget = useCallback(async (target) => {
    setError("");
    setLoading(true);
    setState({
      conversation: null,
      other: {
        user_id: target?.target_user_id || "",
        username: target?.username || "",
        display_name: target?.display_name || target?.username || "A Baddie",
        photo_url: target?.photo_url || "",
      },
      messages: [],
      canReply: false,
      target: target || null,
      earlier_cursor: "",
    });
    try {
      const res = await base44.functions.invoke("getFollowState", { profile_id: target?.profile_id });
      const following = !!(res?.data ?? res)?.following;
      setState((prev) => (prev ? { ...prev, canReply: following } : prev));
    } catch {
      // Leave the composer closed; the send is refused server-side regardless.
    } finally {
      setLoading(false);
    }
  }, []);

  const openAdminTarget = useCallback(async (targetUserId) => {
    setError("");
    setLoading(true);
    setState(null);
    try {
      const { data } = await base44.functions.invoke("manageMessages", { action: "admin_target", target_user_id: targetUserId });
      if (data?.error) throw new Error(data.error);
      if (data.conversation_id) await openThread(data.conversation_id);
      else setState({ conversation: null, other: data.other, messages: [], canReply: true, target: { target_user_id: targetUserId }, earlier_cursor: "" });
    } catch (e) {
      setError(messageErrorCopy(e?.response?.data?.error || e?.message));
    } finally {
      setLoading(false);
    }
  }, [openThread]);

  const followTarget = useCallback(async () => {
    const profileId = state?.target?.profile_id;
    if (!profileId) return;
    try {
      await base44.functions.invoke("toggleFollow", { profile_id: profileId });
      setState((prev) => (prev ? { ...prev, canReply: true } : prev));
    } catch {
      setError("Couldn't follow this creator. Please try again.");
    }
  }, [state?.target?.profile_id]);

  const send = useCallback(async (rawBody) => {
    const text = String(rawBody || "").trim();
    if (!text || sending) return false;
    setSending(true);
    setError("");
    const payload = state?.conversation?.id
      ? { conversation_id: state.conversation.id, body: text, client_token: newMessageToken() }
      : { target_profile_id: state?.target?.profile_id, target_user_id: state?.target?.target_user_id, body: text, client_token: newMessageToken() };
    try {
      const res = await base44.functions.invoke("sendDirectMessage", payload);
      const data = res?.data ?? res;
      if (data?.error) {
        setError(messageErrorCopy(data.error));
        return false;
      }
      setState((prev) => (prev ? { ...prev, conversation: data.conversation, messages: [...prev.messages, data.message], canReply: true } : prev));
      loadInbox();
      return true;
    } catch (e) {
      setError(messageErrorCopy(e?.response?.data?.error || e?.message));
      return false;
    } finally {
      setSending(false);
    }
  }, [state?.conversation?.id, state?.target?.profile_id, state?.target?.target_user_id, sending, loadInbox]);

  // Block or unblock the other member of the open conversation. The server closes
  // messaging and removes the follows; the thread is re-read for the result.
  const setBlocked = useCallback(async (blocked) => {
    const conversationId = state?.conversation?.id;
    const otherId = state?.other?.user_id;
    if (!conversationId || !otherId || blocking) return;
    setBlocking(true);
    setError("");
    try {
      const res = await base44.functions.invoke("toggleUserBlock", { action: blocked ? "block" : "unblock", user_id: otherId });
      const data = res?.data ?? res;
      if (data?.error) throw new Error(data.error);
      await openThread(conversationId);
    } catch {
      setError(blocked ? "That member wasn't blocked. Please try again." : "That member wasn't unblocked. Please try again.");
    } finally {
      setBlocking(false);
    }
  }, [state?.conversation?.id, state?.other?.user_id, blocking, openThread]);

  return {
    blocking, setBlocked,
    inbox, state, loading, sending, error, loadInbox, openThread, openTarget, openAdminTarget, followTarget, send, closeThread,
    // History on demand: what is still unloaded, and how to ask for it.
    hasMoreInbox: !!inbox?.cursor, loadingMore, loadMoreInbox,
    hasEarlier: !!state?.earlier_cursor, loadingEarlier, loadEarlier,
  };
}