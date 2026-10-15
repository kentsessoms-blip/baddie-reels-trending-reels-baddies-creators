import { useQuery } from "@tanstack/react-query";
import { reelCall } from "@/lib/reels";
import useVibesCounter from "@/hooks/useVibesCounter";

export default function usePublicVibes(limit = 12) {
  const counter = useVibesCounter();
  const feed = useQuery({
    queryKey: ["public-vibes-feed"],
    queryFn: () => reelCall("getReelsFeed", {}),
    staleTime: 30000,
    retry: false,
  });
  return {
    ...counter,
    items: feed.data?.restricted ? [] : (feed.data?.items || []).slice(0, limit),
    loading: feed.isPending,
    feedError: feed.isError || !!feed.data?.error,
    refreshFeed: feed.refetch,
  };
}