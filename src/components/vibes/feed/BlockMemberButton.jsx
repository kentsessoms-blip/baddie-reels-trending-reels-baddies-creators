import React from "react";
import { Ban, Loader2 } from "lucide-react";

// Blocks or unblocks the other member from inside a conversation, so a creator
// can stop someone who messages them without needing to find a reel of theirs.
export default function BlockMemberButton({ name, blocked, busy, onChange, className = "" }) {
  const press = () => {
    if (!blocked && !window.confirm(`Block ${name}? You won't be able to message or follow each other.`)) return;
    onChange(!blocked);
  };
  return (
    <button type="button" className={className} onClick={press} disabled={busy} aria-label={`${blocked ? "Unblock" : "Block"} ${name}`}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ban className="h-4 w-4" />}
      <span>{blocked ? "Unblock" : "Block"}</span>
    </button>
  );
}