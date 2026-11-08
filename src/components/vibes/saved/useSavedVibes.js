import { useInfiniteQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

// The member's saved vibes and collections, read through the server so the
// collection list and the saved items always come from one consistent snapshot.

export async function savedCall(payload) {
  const res = await base44.functions.invoke("manageVibeSaves", payload);
  return res?.data ?? res;
}

export default function useSavedVibes(collectionId, enabled = true) {
  const query = useInfiniteQuery({
    queryKey: ["saved-vibes", collectionId || "all"],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      savedCall({ action: "saved", collection_id: collectionId || "", cursor: pageParam || 0 }),
    getNextPageParam: (last) => (last?.next_cursor == null ? undefined : last.next_cursor),
    enabled,
    staleTime: 15000,
    retry: false,
  });
  const pages = query.data?.pages || [];
  return {
    ...query,
    items: pages.flatMap((page) => page?.items || []),
    collections: pages[0]?.collections || [],
    ungrouped: pages[0]?.ungrouped || 0,
    total: pages[0]?.total || 0,
  };
}