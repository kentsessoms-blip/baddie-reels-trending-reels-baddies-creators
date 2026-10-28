import useOptimisticVibeEngagement from "@/components/vibes/feed/useOptimisticVibeEngagement";

export default function useVibeSave(vibeId, user, active) {
  const { selected: saved, count, busy, toggle } = useOptimisticVibeEngagement(vibeId, user, active, "save");
  return { saved, count, busy, toggle };
}