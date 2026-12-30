import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const AGENT_NAME = "admin_console_agent";
const STORAGE_KEY = "baddie.adminAgent.conversationId";

// One running conversation with the admin console agent, remembered in this
// browser so the admin picks up where they left off.
export default function useAdminAgent() {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [starting, setStarting] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        let conv = saved ? await base44.agents.getConversation(saved).catch(() => null) : null;
        if (!conv) {
          conv = await base44.agents.createConversation({
            agent_name: AGENT_NAME,
            metadata: { name: "Admin console agent", description: "Admin console agent" },
          });
          window.localStorage.setItem(STORAGE_KEY, conv.id);
        }
        if (cancelled) return;
        setConversation(conv);
        setMessages(conv.messages || []);
      } catch (e) {
        if (!cancelled) setError("Couldn't open the agent. Reload the dashboard to try again.");
      } finally {
        if (!cancelled) setStarting(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const conversationId = conversation?.id;

  useEffect(() => {
    if (!conversationId) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversationId, (data) => {
      const next = data.messages || [];
      setMessages(next);
      const last = next[next.length - 1];
      if (last?.role === "assistant" && last?.content) setBusy(false);
    });
    return () => unsubscribe();
  }, [conversationId]);

  const send = useCallback(async (text) => {
    const content = String(text || "").trim();
    if (!content || !conversation || busy) return false;
    setError("");
    setBusy(true);
    setMessages((prev) => [...prev, { role: "user", content }]);
    try {
      await base44.agents.addMessage(conversation, { role: "user", content });
      return true;
    } catch (e) {
      setBusy(false);
      setError(e?.response?.data?.error || "That message didn't send. Try again.");
      return false;
    }
  }, [conversation, busy]);

  return { messages, starting, busy, error, send };
}