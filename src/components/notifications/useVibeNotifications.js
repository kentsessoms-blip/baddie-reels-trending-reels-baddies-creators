import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useVibeNotifications(user, enabled = true) {
  const client = useQueryClient();
  const key = ["vibe-notifications", user?.id];
  const query = useInfiniteQuery({
    queryKey: key,
    enabled: !!user?.id && enabled,
    initialPageParam: null,
    staleTime: 15000,
    refetchOnWindowFocus: true,
    queryFn: async ({ pageParam }) => {
      const { data } = await base44.functions.invoke("manageVibeNotifications", { action: "list", cursor: pageParam });
      if (data.error) throw new Error(data.error);
      return data;
    },
    getNextPageParam: (page) => page.has_more ? page.next_cursor : undefined,
  });
  const markRead = useMutation({
    mutationFn: async (ids) => {
      const { data } = await base44.functions.invoke("manageVibeNotifications", { action: "mark_read", ids });
      if (data.error) throw new Error(data.error);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return { ...query, items: query.data?.pages.flatMap((page) => page.items) || [], unread: query.data?.pages[0]?.unread || 0, markRead };
}