import { useQuery } from "@tanstack/react-query";
import { reelCall } from "@/lib/reels";

export default function useVibesFeed(tab) {
  const feed = useQuery({
    queryKey: ["public-vibes-feed"],
    queryFn: () => reelCall("getReelsFeed", {}),
    staleTime: 30000,
    retry: false,
  });
  return {
    ...feed,
    items: feed.data?.restricted ? [] : (tab === "trending" ? feed.data?.trending : feed.data?.items) || [],
  };
}