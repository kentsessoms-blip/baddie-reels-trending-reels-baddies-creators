import React, { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, Loader2 } from "lucide-react";
import { listenForPull } from "@/components/mobile/pullGesture";

export default function MobilePullRefresh() {
  const queryClient = useQueryClient();
  const busy = useRef(false);
  const mounted = useRef(true);
  const [distance, setDistance] = useState(0);
  const [status, setStatus] = useState("");
  useEffect(() => {
    mounted.current = true;
    const refresh = async () => {
      busy.current = true;
      setStatus("Refreshing");
      try {
        const pending = [queryClient.refetchQueries({ type: "active" }, { throwOnError: true })];
        window.dispatchEvent(new CustomEvent("mobile-pull-refresh", { detail: { waitUntil: (promise) => pending.push(promise) } }));
        await Promise.all(pending);
        if (mounted.current) setStatus("");
      } catch {
        if (mounted.current) setStatus("Couldn't refresh. Pull to retry.");
      } finally { busy.current = false; }
    };
    const stop = listenForPull(setDistance, refresh, () => busy.current);
    return () => { mounted.current = false; stop(); };
  }, [queryClient]);
  if (!distance && !status) return null;
  return <div className="mobile-pull-indicator" role="status" aria-live="polite">
    {status === "Refreshing" ? <Loader2 size={20} className="animate-spin" /> : <ArrowDown size={20} className={distance >= 64 ? "rotate-180" : ""} />}
    <span>{status || (distance >= 64 ? "Release to refresh" : "Pull to refresh")}</span>
  </div>;
}