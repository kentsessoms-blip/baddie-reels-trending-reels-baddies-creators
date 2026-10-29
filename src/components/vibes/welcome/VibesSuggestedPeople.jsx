import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useShowcaseFeed } from "@/components/showcase/useShowcaseFeed";
import useMobileLayout from "@/hooks/useMobileLayout";
import SuggestedPersonCard from "./SuggestedPersonCard";

// "Suggested for you" — the horizontal PEOPLE carousel on the BaddieVibes
// welcome page. Three different surfaces, deliberately kept apart:
//   • a member's own media  → two-column grid on her profile
//   • the BaddieVibes feed  → vertical one-video-at-a-time watch shell
//   • suggested people      → this sideways swipe row
//
// Discovery privacy is the server's job: rows come from getShowcaseCreators,
// which only ever returns approved + explicitly discovery-opted-in members whose
// profile is currently public, pinned to this organization and excluding
// age-restricted profiles, the viewer herself and anyone in a block
// relationship with her. Nothing here reads profiles directly or widens that.
// Rendered below the desktop breakpoint only, so desktop stays as it is.

const DISMISS_KEY_PREFIX = "vibes:suggested-people:";
const SUGGESTION_LIMIT = 12;
const SKELETON_COUNT = 3;

function readDismissed(key) {
  try {
    const raw = window.localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((value) => typeof value === "string") : [];
  } catch {
    return [];
  }
}

export default function VibesSuggestedPeople() {
  const mobile = useMobileLayout();
  const feed = useShowcaseFeed({ scope: "for_you", limit: SUGGESTION_LIMIT });
  // undefined = still resolving; null = visitor (not signed in).
  const [viewer, setViewer] = useState(undefined);
  const [dismissed, setDismissed] = useState([]);

  useEffect(() => {
    let active = true;
    base44.auth.me()
      .then((user) => { if (active) setViewer(user || null); })
      .catch(() => { if (active) setViewer(null); });
    return () => { active = false; };
  }, []);

  // Dismissal is a viewer-local preference: it hides that one suggestion from
  // this viewer on this device. It never deletes, blocks or changes the member.
  const viewerKey = viewer?.id ? `user:${viewer.id}` : "visitor";
  useEffect(() => {
    setDismissed(readDismissed(DISMISS_KEY_PREFIX + viewerKey));
  }, [viewerKey]);

  const visible = useMemo(
    () => (feed.items || []).filter((person) => person?.username && !dismissed.includes(person.username)),
    [feed.items, dismissed]
  );

  const dismiss = (username) => {
    setDismissed((current) => {
      const next = Array.from(new Set([...current, username])).slice(-200);
      try { window.localStorage.setItem(DISMISS_KEY_PREFIX + viewerKey, JSON.stringify(next)); } catch { /* storage unavailable */ }
      return next;
    });
  };

  if (!mobile) return null;

  const busy = feed.status === "loading" || viewer === undefined;
  const note = feed.status === "error"
    ? "Couldn't load suggestions right now."
    : feed.data && feed.data.state !== "ok" ? feed.data.note : "";
  const nothingLeft = !busy && !note && visible.length === 0;

  if (nothingLeft) return null;

  return (
    <section className="vw-people" aria-labelledby="vw-people-title" aria-busy={busy || undefined}>
      <div className="vw-people-head">
        <p className="vw-kicker">People to follow</p>
        <h2 id="vw-people-title">Suggested for you</h2>
        {!busy && !note && (
          <p className="vw-people-sub">{feed.data?.note || "Approved members who opted into discovery"}</p>
        )}
      </div>

      {busy ? (
        <ul className="vw-people-row" aria-hidden="true">
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <li key={index} className="vw-person vw-person-skeleton">
              <span className="vw-person-avatar" />
              <span className="vw-person-line" />
              <span className="vw-person-line is-short" />
            </li>
          ))}
        </ul>
      ) : note ? (
        <p className="vw-people-note">{note}</p>
      ) : (
        <ul className="vw-people-row" aria-label="Suggested members — swipe sideways for more">
          {visible.map((person) => (
            <SuggestedPersonCard
              key={person.id || person.username}
              person={person}
              viewer={viewer}
              onDismiss={() => dismiss(person.username)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}