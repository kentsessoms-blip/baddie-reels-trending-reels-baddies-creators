import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

export default function useOptimisticVibeEngagement(vibeId, user, active, kind) {
  const [selected, setSelected] = useState(false);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const revision = useRef(0);
  const pending = useRef(false);
  const userId = user?.id;
  const field = kind === "like" ? "liked" : "saved";
  const countField = kind === "like" ? "likes_count" : "saves_count";
  useEffect(() => {
    const version = ++revision.current;
    pending.current = false;
    setSelected(false); setCount(0); setBusy(false); setReady(false);
    if (!vibeId || !userId || !active) return;
    base44.functions.invoke("engageVibe", { action: "get", vibe_id: vibeId }).then((res) => {
      const data = res?.data ?? res;
      if (revision.current === version && !data.error) {
        setSelected(!!data[field]); setCount(data[countField] ?? 0); setReady(true);
      }
    }).catch(() => {});
    return () => { ++revision.current; };
  }, [vibeId, userId, active, field, countField]);
  const toggle = async () => {
    if (!userId) { base44.auth.redirectToLogin(window.location.href); return; }
    if (!vibeId || pending.current) return;
    const previous = { selected, count, ready };
    const version = ++revision.current;
    pending.current = true;
    setBusy(true); setReady(true);
    setSelected(!selected);
    setCount(Math.max(0, count + (selected ? -1 : 1)));
    try {
      const res = await base44.functions.invoke("engageVibe", { action: `toggle_${kind}`, vibe_id: vibeId });
      const data = res?.data ?? res;
      if (data.error) throw new Error(data.error);
      if (revision.current === version) {
        setSelected(!!data[field]); setCount(data[countField] ?? Math.max(0, previous.count + (previous.selected ? -1 : 1)));
      }
    } catch {
      if (revision.current === version) {
        setSelected(previous.selected); setCount(previous.count); setReady(previous.ready);
        toast({ title: kind === "like" ? "Like wasn't saved" : "Save wasn't updated", description: "Your previous selection was restored. Please try again.", variant: "destructive" });
      }
    } finally {
      if (revision.current === version) { pending.current = false; setBusy(false); }
    }
  };
  return { selected, count, busy, ready, toggle };
}