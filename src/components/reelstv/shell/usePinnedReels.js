import useSavedVibes from "@/components/vibes/saved/useSavedVibes";

const LIMIT = 8;

// The reels this member saved, read through the existing server function that
// already scopes every read to the signed-in account. Nothing is invented: an
// empty list means they have not saved a reel yet.
export default function usePinnedReels(user, open) {
  const enabled = !!open && !!user?.id;
  const query = useSavedVibes("", enabled);
  return {
    items: (query.items || []).slice(0, LIMIT),
    total: query.total || 0,
    loading: enabled && query.isPending,
    error: enabled && query.isError,
  };
}