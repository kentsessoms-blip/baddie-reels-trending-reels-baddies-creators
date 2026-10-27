import React from "react";
import { Link } from "react-router-dom";
import { Loader2, Repeat2 } from "lucide-react";
import useVibeRelations from "@/components/vibes/feed/useVibeRelations";
import VibeCreatorTags from "@/components/vibes/feed/VibeCreatorTags";
import VibesActionRail from "@/components/vibes/feed/VibesActionRail";

export default function VibeMemberActions({ vibe, user, onAction }) {
  const { state, mutation, error } = useVibeRelations(vibe.id, user);
  const data = state.data;
  return <div className="vf-watch-tools space-y-3">
    <VibesActionRail vibe={vibe} user={user} active onAction={onAction} />
    {!user ? <Link to="/login?returnTo=%2Fvibes" className="vf-pill">Sign in to repost</Link> : <>
      {state.isPending && <p role="status" className="flex items-center gap-2 text-sm text-vibes-paper/70"><Loader2 className="h-4 w-4 animate-spin" />Loading reposts and tags</p>}
      {data?.available && <>
        <button type="button" disabled={mutation.isPending || state.isFetching} aria-pressed={!!data.reposted} className="vf-pill disabled:opacity-50" onClick={() => mutation.mutate({ action: "repost", enabled: !data.reposted })}>
          <Repeat2 className="h-4 w-4" />{data.reposted ? "Remove repost" : "Repost"}
        </button>
        {data.reposted && <p role="status" className="text-xs text-vibes-paper/70">Saved in your Reposts tab.</p>}
        <VibeCreatorTags data={data} mutation={mutation} />
      </>}
      {data?.available === false && <p className="text-xs text-vibes-paper/70">Reposts and tags are available on public vibes.</p>}
      {error && <p role="alert" className="text-sm text-vibes-pink">{error}</p>}
      {state.isError && <button type="button" className="vf-pill" onClick={() => state.refetch()}>Try again</button>}
    </>}
  </div>;
}