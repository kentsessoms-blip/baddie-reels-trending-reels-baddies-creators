import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { toast } from "@/components/ui/use-toast";

export default function useVibeNotificationEvents(user) {
  const client = useQueryClient();
  useEffect(() => {
    if (!user?.id) return;
    return base44.entities.VibeNotification.subscribe((event) => {
      if (event.type !== "delete" && event.data?.recipient_user_id !== user.id) return;
      client.invalidateQueries({ queryKey: ["vibe-notifications", user.id] });
      if (event.type === "create" && ["review_approved", "review_rejected"].includes(event.data?.type)) {
        toast({ title: event.data.type === "review_approved" ? "Your vibe was approved" : "Your vibe was rejected", description: `${event.data.vibe_title || "Your vibe"}. Open Alerts for details.`, duration: 6000 });
      }
    });
  }, [user?.id, client]);
}