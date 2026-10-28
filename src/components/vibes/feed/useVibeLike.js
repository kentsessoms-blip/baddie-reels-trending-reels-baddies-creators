import useOptimisticVibeEngagement from "@/components/vibes/feed/useOptimisticVibeEngagement";

export default function useVibeLike(vibeId, user, active) {
  const { selected: liked, count, busy, ready, toggle } = useOptimisticVibeEngagement(vibeId, user, active, "like");
  return { liked, count, busy, ready, toggle };
}