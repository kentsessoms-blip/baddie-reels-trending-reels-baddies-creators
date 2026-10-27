import React, { useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";

export default function VibeCreatorTags({ data, mutation }) {
  const [username, setUsername] = useState("");
  const tags = data?.tags || [];
  return <div className="space-y-3">
    {tags.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Tagged members">
      {tags.map((tag) => <li key={tag.id} className="flex items-center gap-2 rounded-full border border-vibes-paper/20 px-3 py-1">
        <Link to={`/${encodeURIComponent(tag.username)}`} className="text-sm text-vibes-paper">@{tag.username}</Link>
        <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate({ action: "untag", tag_id: tag.id })} aria-label={`Remove tag @${tag.username}`} className="grid min-h-9 min-w-9 place-items-center text-vibes-paper"><X className="h-4 w-4" /></button>
      </li>)}
    </ul>}
    {data?.can_tag && <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
      event.preventDefault();
      mutation.mutate({ action: "tag", username }, { onSuccess: () => setUsername("") });
    }}>
      <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-vibes-paper/70">Tag a member (up to 5)
        <input value={username} onChange={(event) => setUsername(event.target.value)} maxLength={80} placeholder="@handle" required className="min-h-11 w-full rounded-xl border border-vibes-paper/20 bg-vibes-black px-3 text-sm text-vibes-paper" />
      </label>
      <button type="submit" disabled={mutation.isPending || tags.length >= 5} className="vf-pill disabled:opacity-50">Add tag</button>
    </form>}
  </div>;
}