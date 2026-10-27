import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useVibeRelations(vibeId, user) {
  const client = useQueryClient();
  const call = async (body) => {
    const response = await base44.functions.invoke("manageVibeRelations", { vibe_id: vibeId, ...body });
    if (response.data?.error) throw new Error(response.data.error);
    return response.data;
  };
  const state = useQuery({
    queryKey: ["vibe-relations", vibeId, user?.id],
    queryFn: () => call({ action: "state" }),
    enabled: !!user?.id && !!vibeId,
    retry: false,
  });
  const mutation = useMutation({
    mutationFn: call,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["vibe-relations", vibeId] });
      client.invalidateQueries({ queryKey: ["public-vibes-feed"] });
    },
  });
  return { state, mutation, error: mutation.error?.response?.data?.error || mutation.error?.message || state.error?.response?.data?.error || state.error?.message };
}