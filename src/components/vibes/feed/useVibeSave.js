import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function useVibeSave(vibeId, user, active) {
  const [saved, setSaved] = useState(false);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!vibeId || !user || !active) return;
    let alive = true;
    base44.functions.invoke("engageVibe", { action: "get", vibe_id: vibeId }).then((res) => {
      const data = res?.data ?? res;
      if (alive) { setSaved(!!data.saved); setCount(data.saves_count ?? 0); }
    }).catch(() => {});
    return () => { alive = false; };
  }, [vibeId, user, active]);
  const toggle = async () => {
    if (!user) { base44.auth.redirectToLogin(window.location.href); return; }
    if (busy) return;
    setBusy(true);
    try {
      const res = await base44.functions.invoke("engageVibe", { action: "toggle_save", vibe_id: vibeId });
      const data = res?.data ?? res;
      setSaved(!!data.saved); setCount(data.saves_count ?? 0);
    } catch {} finally { setBusy(false); }
  };
  return { saved, count, busy, toggle };
}