import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { reelCall } from "@/lib/reels";

export default function useVibesFeed(tab, theme, search = "") {
  const feed = useQuery({
    queryKey: ["public-vibes-feed", theme, search],
    queryFn: () => reelCall("getReelsFeed", { theme, search }),
    staleTime: 30000,
    retry: false,
    placeholderData: keepPreviousData,
  });
  return {
    ...feed,
    items: feed.data?.restricted ? [] : (tab === "trending" ? feed.data?.trending : tab === "for_you" ? feed.data?.for_you : feed.data?.items) || [],
  };
}