import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Loader2, UserCheck, UserPlus, X } from "lucide-react";

// One compact suggested-member card. Only facts the directory actually returned
// are shown: display name, handle, photo, and the viewer's own follow state
// (server-supplied per card). No mutuals, counts, badges or invented bios.
export default function SuggestedPersonCard({ person, viewer, onDismiss }) {
  const [following, setFollowing] = useState(person.viewer_following === true);
  const [busy, setBusy] = useState(false);

  // The directory re-reads on focus, so a refreshed page keeps the button in
  // step with the server's own record of this viewer's follow.
  useEffect(() => {
    setFollowing(person.viewer_following === true);
  }, [person.username, person.viewer_following]);

  const label = person.display_name || person.username;
  const handle = person.username ? `@${person.username}` : "";
  const href = person.profile_url || `/${person.username}`;

  const toggleFollow = async () => {
    if (!person.username || busy) return;
    // Authenticated action: guests go through the existing login flow and come
    // back to this page.
    if (!viewer) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setBusy(true);
    try {
      const res = await base44.functions.invoke("toggleFollow", { username: person.username });
      if (typeof res?.data?.following === "boolean") setFollowing(res.data.following);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="vw-person">
      <button
        type="button"
        className="vw-person-dismiss"
        onClick={onDismiss}
        aria-label={`Dismiss ${label} from suggestions`}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <Link to={href} className="vw-person-open">
        <span className="vw-person-avatar">
          {person.photo_url ? (
            <Image src={person.photo_url} alt="" fittingType="fill" className="vw-person-photo" />
          ) : (
            <span className="vw-person-initial" aria-hidden="true">{label.charAt(0).toUpperCase()}</span>
          )}
        </span>
        <span className="vw-person-name">{label}</span>
        {handle && <span className="vw-person-handle">{handle}</span>}
      </Link>

      <button
        type="button"
        onClick={toggleFollow}
        disabled={busy}
        aria-pressed={following}
        aria-label={following ? `Unfollow ${label}` : `Follow ${label}`}
        className={`vw-person-follow${following ? " is-following" : ""}`}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          : following ? <UserCheck className="h-4 w-4" aria-hidden="true" />
            : <UserPlus className="h-4 w-4" aria-hidden="true" />}
        <span>{following ? "Following" : "Follow"}</span>
      </button>
    </li>
  );
}