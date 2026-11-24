import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { reelCall } from "@/lib/reels";
import { toast } from "@/components/ui/use-toast";

export default function useVibeFollow(profileId, user, active, returnTo = "/vibes") {
  const navigate = useNavigate();
  const cache = useQueryClient();
  const key = ["vibe-follow", profileId, user?.id];
  const state = useQuery({ queryKey: key, queryFn: () => reelCall("getFollowState", { profile_id: profileId }), enabled: !!profileId && !!user && active, staleTime: 30000 });
  const mutation = useMutation({
    mutationFn: async () => {
      const data = await reelCall("toggleFollow", { profile_id: profileId });
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => cache.setQueryData(key, (old) => ({ ...old, ...data })),
    onError: () => toast({ title: "Couldn't update your follow", description: "Please try again.", variant: "destructive" }),
  });
  return { following: !!state.data?.following, busy: mutation.isPending, follow: () => user ? mutation.mutate() : navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`) };
}