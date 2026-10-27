import React from "react";
import { Repeat2, SquareUser } from "lucide-react";

// An honest empty state for a content tab this app does not collect yet.
//
// Reposts and Tagged have no stored relation anywhere in BaddieVibes, so these
// tabs say exactly that. They are never filled with unrelated videos, and the
// other tabs' content is never relabelled as reposts or tags.
const COPY = {
  reposts: {
    Icon: Repeat2,
    title: "Reposts aren't collected yet",
    body: "BaddieVibes doesn't gather reposts from other apps, so there's nothing to show on this tab yet.",
  },
  tagged: {
    Icon: SquareUser,
    title: "Tagged vibes aren't collected yet",
    body: "Vibes you're tagged in don't appear on BaddieVibes yet, so there's nothing to show on this tab yet.",
  },
};

export default function VibesTabEmpty({ tab }) {
  const copy = COPY[tab];
  if (!copy) return null;
  const { Icon, title, body } = copy;
  return <div className="vp-tab-empty" role="tabpanel" aria-label={title}>
    <Icon className="vp-tab-empty-icon" aria-hidden="true" />
    <p className="vp-tab-empty-title">{title}</p>
    <p className="vp-tab-empty-body">{body}</p>
  </div>;
}