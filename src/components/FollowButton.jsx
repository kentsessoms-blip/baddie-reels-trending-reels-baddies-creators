import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import { base44 } from "@/api/base44Client";
import { UserPlus, UserCheck, Loader2 } from "lucide-react";

// Public profile follow button. Logged-in users follow/unfollow in one tap;
// anonymous visitors are sent to login. Shows the public follower count next
// to the button. The profile owner sees only their count (no self-follow).
export default function FollowButton({ profile, viewer, variant, labels }) {
  const [state, setState] = useState({ following: false, follower_count: 0, loaded: false });
  const location = useLocation();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    base44.functions
      .invoke("getFollowState", { profile_id: profile.id })
      .then((res) => {
        if (cancelled) return;
        setState({
          following: !!res.data?.following,
          follower_count: res.data?.follower_count ?? null,
          loaded: true,
        });
      })
      .catch(() => {
        if (!cancelled) setState((s) => ({ ...s, loaded: true, follower_count: null }));
      });
    return () => {
      cancelled = true;
    };
  }, [profile.id, viewer?.id]);

  const isSelf = viewer?.id && viewer.id === profile.created_by_id;

  const onClick = async () => {
    if (!viewer) {
      const destination = profile.username ? `/profile/${encodeURIComponent(profile.username)}?follow=${encodeURIComponent(profile.id)}` : location.pathname + location.search;
      navigate(`/login?returnTo=${encodeURIComponent(destination)}`);
      return;
    }
    if (isSelf || busy || !state.loaded) return;
    setFailed(false);
    const previous = state;
    setState({
      ...state,
      following: !state.following,
      follower_count: state.follower_count == null ? null : Math.max(0, state.follower_count + (state.following ? -1 : 1)),
    });
    setBusy(true);
    try {
      const res = await base44.functions.invoke("toggleFollow", { profile_id: profile.id });
      if (res.data?.error) throw new Error(res.data.error);
      setState((s) => ({
        ...s,
        following: !!res.data?.following,
        follower_count: res.data?.follower_count ?? s.follower_count,
      }));
    } catch {
      setState(previous);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const followIntent = new URLSearchParams(location.search).get('follow');
  const resume = !!viewer && !isSelf && (followIntent === String(profile.id) || followIntent === '1');
  useEffect(() => {
    if (resume && state.loaded) document.getElementById(`follow-${profile.id}`)?.focus();
  }, [resume, state.loaded, profile.id]);
  const countLabel = state.loaded && state.follower_count != null ? `${state.follower_count} follower${state.follower_count === 1 ? "" : "s"}` : null;

  if (variant === "card") {
    if (isSelf) return <span>{state.loaded ? countLabel : "…"}</span>;
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={busy || (!state.loaded && !!viewer)}
        aria-pressed={state.following}
      >
        {busy ? <Loader2 className="animate-spin" /> : state.following ? <UserCheck /> : <UserPlus />}
        {failed ? "Retry" : state.following ? labels.following : labels.follow}
      </button>
    );
  }

  if (isSelf) {
    if (!countLabel) return null;
    return (
      <span
        className={
          variant === "identity"
            ? "profile-identity-follower-count"
            : "inline-flex items-center gap-1.5 rounded-full bg-black/30 px-3 py-1.5 text-xs font-semibold text-white/80 backdrop-blur"
        }
      >
        {countLabel}
      </span>
    );
  }

  const following = state.following;
  return (
    <div className={variant === "identity" ? "profile-identity-follow" : "flex items-center gap-2"}>
      {resume && !following && <span className="sr-only" role="status">You're signed in. Confirm below to follow this creator.</span>}
      <button
        id={resume ? `follow-${profile.id}` : undefined}
        onClick={onClick}
        disabled={busy || !state.loaded}
        aria-pressed={following}
        className={
          variant === "identity"
            ? "profile-identity-follow-button inline-flex items-center gap-1.5 disabled:opacity-60"
            : "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition active:scale-[0.97] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
        }
        style={
          following
            ? {
                background: "rgba(0,0,0,0.35)",
                border: "1px solid rgba(236,72,153,0.55)",
                color: "#fbcfe8",
                backdropFilter: "blur(6px)",
              }
            : {
                background: "linear-gradient(135deg,#ec4899,#db2777)",
                color: "#fff",
                boxShadow: "0 4px 14px rgba(236,72,153,0.45)",
              }
        }
      >
        {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {!busy &&
          variant !== "identity" &&
          (following ? <UserCheck className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />)}
        {following ? "Following" : "Follow"}
      </button>
      {countLabel && <span
        className={
          variant === "identity"
            ? "profile-identity-follower-count"
            : "inline-flex items-center rounded-full bg-black/30 px-2.5 py-1.5 text-xs font-semibold text-white/80 backdrop-blur"
        }
      >
        {countLabel}
      </span>}
    </div>
  );
}