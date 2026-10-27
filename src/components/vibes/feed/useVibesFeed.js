import { useEffect } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { reelCall } from "@/lib/reels";

export default function useVibesFeed(tab, theme, search = "") {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!user?.id) return;
    return base44.entities.BaddieLink.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
    });
  }, [user?.id, queryClient]);
  const feed = useInfiniteQuery({
    queryKey: ["public-vibes-feed", theme, search, user?.id || "guest"],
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