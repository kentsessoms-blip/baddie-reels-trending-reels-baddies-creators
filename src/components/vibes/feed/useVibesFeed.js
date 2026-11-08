import { useEffect } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { reelCall } from "@/lib/reels";

export default function useVibesFeed(tab, theme, search = "", contentTab = "posts") {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!user?.id) return;
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["public-vibes-feed"] });
    const stopPosts = base44.entities.BaddieLink.subscribe(refresh);
    const stopRelations = base44.entities.VibeRelation.subscribe(refresh);
    return () => { stopPosts(); stopRelations(); };
  }, [user?.id, queryClient]);
  const collection = ["reposts", "tagged"].includes(contentTab) ? contentTab : null;
  const feed = useInfiniteQuery({
    queryKey: ["public-vibes-feed", theme, search, user?.id || "guest", collection],
    initialPageParam: null,
    queryFn: ({ pageParam }) => reelCall("getReelsFeed", { theme, search, collection, cursor: pageParam || undefined }),
    getNextPageParam: (lastPage) => lastPage?.next_cursor || undefined,
    staleTime: 30000,
    retry: false,
  });
  const pages = feed.data?.pages || [];
  const key = collection ? "items"
    : tab === "trending" ? "trending"
      : tab === "for_you" ? "for_you"
        : tab === "following" ? "following"
          : "items";
  return {
    ...feed,
    data: pages[0],
    items: pages.flatMap((page) => page?.restricted ? [] : page?.[key] || []),
  };
}