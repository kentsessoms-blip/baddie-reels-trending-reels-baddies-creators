import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function useVibeLike(vibeId, user, active) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!vibeId || !user || !active) return;
    let alive = true;
    base44.functions.invoke("engageVibe", { action: "get", vibe_id: vibeId }).then((res) => {
      const data = res?.data ?? res;
      if (alive) { setLiked(!!data.liked); setCount(data.likes_count ?? 0); }
    }).catch(() => {});
    return () => { alive = false; };
  }, [vibeId, user, active]);
  const toggle = async () => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    if (busy) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke("engageVibe", { action: "toggle_like", vibe_id: vibeId });
      const data = res?.data ?? res;
      setLiked(!!data.liked); setCount(data.likes_count ?? 0);
    } finally { setBusy(false); }
  };
  return { liked, count, busy, toggle };
}