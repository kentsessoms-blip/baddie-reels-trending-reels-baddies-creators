import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useVibesCounter() {
  const query = useQuery({
    queryKey: ["vibes-trial-counter"],
    queryFn: async () => {
      const response = await base44.functions.invoke("getCountersVibesTrial", {});
      const counters = response.data;
      if (counters?.error || !Number.isFinite(counters?.spots_left)) throw new Error("Counter unavailable");
      return counters;
    },
    staleTime: 15000,
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: false,
  });
  return {
    counters: query.data || null,
    spotsLeft: query.data?.spots_left ?? null,
    claimsUsed: query.data?.claims_used ?? null,
    counterLoading: query.isPending,
    counterError: query.isError,
    refreshCounters: query.refetch,
  };
}