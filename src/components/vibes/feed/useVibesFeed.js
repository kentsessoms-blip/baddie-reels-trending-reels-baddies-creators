import { useInfiniteQuery } from "@tanstack/react-query";
import { reelCall } from "@/lib/reels";

export default function useVibesFeed(tab, theme, search = "") {
  const feed = useInfiniteQuery({
    queryKey: ["public-vibes-feed", theme, search],
    initialPageParam: null,
    queryFn: ({ pageParam }) => reelCall("getReelsFeed", { theme, search, cursor: pageParam || undefined }),
    getNextPageParam: (lastPage) => lastPage?.next_cursor || undefined,
    staleTime: 30000,
    retry: false,
  });
  const pages = feed.data?.pages || [];
  const key = tab === "trending" ? "trending" : tab === "for_you" ? "for_you" : "items";
  return {
    ...feed,
    data: pages[0],
    items: pages.flatMap((page) => page?.restricted ? [] : page?.[key] || []),
  };
}