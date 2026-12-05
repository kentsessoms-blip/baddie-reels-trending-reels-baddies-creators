import { useCallback, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";

// The member's own Jasmine threads, plus which ones they pinned.
//
// History comes from manageJosylnConversation, which scopes every row to the
// signed-in member on the server. Pins are a per-member, per-device preference
// kept in this browser — they never touch the conversation itself.
const pinsKey = (userId) => `baddie:assistant-pins:${userId}`;

function readPins(userId) {
  if (!userId) return [];
  try {
    const raw = JSON.parse(localStorage.getItem(pinsKey(userId)) || "[]");
    return Array.isArray(raw) ? raw.filter((id) => typeof id === "string") : [];
  } catch (error) {
    return [];
  }
}

function writePins(userId, ids) {
  try {
    localStorage.setItem(pinsKey(userId), JSON.stringify(ids));
  } catch (error) {
    // Private mode: pins simply don't survive the session.
  }
}

export default function useShellThreads(user, open = true) {
  const [threads, setThreads] = useState([]);
  const [pins, setPins] = useState(() => readPins(user?.id));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!user?.id) {
      setThreads([]);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data } = await base44.functions.invoke("manageJosylnConversation", { action: "list" });
      setThreads(Array.isArray(data?.conversations) ? data.conversations : []);
    } catch (err) {
      setError(err?.response?.data?.error || "Your chat history couldn't load.");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    setPins(readPins(user?.id));
    // History is only fetched when the shell actually opens, and refreshed each
    // time it does, so a page load never pays for it.
    if (open) load();
  }, [user?.id, open, load]);

  const togglePin = useCallback(
    (id) => {
      if (!user?.id || !id) return;
      setPins((current) => {
        const next = current.includes(id) ? current.filter((pin) => pin !== id) : [id, ...current];
        writePins(user.id, next);
        return next;
      });
    },
    [user?.id]
  );

  const { pinned, history } = useMemo(() => {
    const pinnedThreads = pins.map((id) => threads.find((thread) => thread.id === id)).filter(Boolean);
    const pinnedIds = new Set(pinnedThreads.map((thread) => thread.id));
    return { pinned: pinnedThreads, history: threads.filter((thread) => !pinnedIds.has(thread.id)) };
  }, [pins, threads]);

  return { threads, pins, pinned, history, loading, error, reload: load, togglePin };
}