import React from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";

// /reels-tv/creator/:username was the first creator address. It now hands the
// visitor to the one canonical profile, keeping any tab or tip parameter.
export default function CreatorProfileRedirect() {
  const { username } = useParams();
  const { search } = useLocation();
  return <Navigate to={`/profile/${encodeURIComponent(username || "")}${search || ""}`} replace />;
}