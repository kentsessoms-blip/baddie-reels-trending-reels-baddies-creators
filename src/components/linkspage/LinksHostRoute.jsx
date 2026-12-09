import React from "react";
import { isBaddieLinkHost } from "@/lib/baddielinkHost";
import LinksPagePublic from "@/pages/LinksPagePublic";
import ReservedHandleGuard from "@/components/reelstv/ReservedHandleGuard";

// On baddielink.me a bare handle is the creator's link page. Everywhere else
// the same path keeps resolving to the full Baddie profile.
export default function LinksHostRoute({ expanded }) {
  if (isBaddieLinkHost()) return <LinksPagePublic />;
  return <ReservedHandleGuard expanded={expanded} />;
}