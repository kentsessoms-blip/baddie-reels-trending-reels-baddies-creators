import React from "react";
import { BadgeCheck } from "lucide-react";

// The verified badge is shown only for a profile whose verification review
// actually passed (BaddieProfile.verified is set by an admin review). A paid
// plan alone never sets it, so nothing here infers verification from billing.
export default function ReelsVerifiedBadge({ verified }) {
  if (!verified) return null;
  return (
    <span className="br-verified" title="Verified Baddie" aria-label="Verified Baddie">
      <BadgeCheck size={12} aria-hidden="true" />
    </span>
  );
}