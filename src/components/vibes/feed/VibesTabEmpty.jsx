import React from "react";
import { Repeat2, SquareUser } from "lucide-react";
import { Link } from "react-router-dom";

// An honest empty state for a content tab this app does not collect yet.
//
// Reposts and Tagged have no stored relation anywhere in BaddieVibes, so these
// tabs say exactly that. They are never filled with unrelated videos, and the
// other tabs' content is never relabelled as reposts or tags.
const COPY = {
  reposts: {
    Icon: Repeat2,
    title: "No reposts yet",
    body: "Open a vibe and tap Repost to add it to your collection.",
  },
  tagged: {
    Icon: SquareUser,
    title: "No tagged vibes yet",
    body: "When a creator tags your handle in a published vibe, it appears here.",
  },
};

export default function VibesTabEmpty({ tab, user }) {
  const copy = COPY[tab];
  if (!copy) return null;
  const { Icon, title, body } = copy;
  return <div className="vp-tab-empty" role="tabpanel" aria-label={title}>
    <Icon className="vp-tab-empty-icon" aria-hidden="true" />
    <p className="vp-tab-empty-title">{user ? title : "Sign in to see your collection"}</p>
    <p className="vp-tab-empty-body">{user ? body : "Reposts and tagged vibes are linked to your account."}</p>
    {!user && <Link className="vf-pill" to={`/login?returnTo=${encodeURIComponent(`/vibes?tab=${tab}`)}`}>Sign in</Link>}
  </div>;
}