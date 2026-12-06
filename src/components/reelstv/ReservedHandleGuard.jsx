import React from "react";
import { Navigate, useParams } from "react-router-dom";
import BaddieProfile from "@/pages/BaddieProfile";

// A stray capitalisation of an app route must never resolve to a creator called
// "@Home". Real route names win before this fallback, and this is the guard for
// the one name that also looks like a handle.
const RESERVED = new Set(["home"]);

export default function ReservedHandleGuard({ expanded }) {
  const { username } = useParams();
  if (RESERVED.has(String(username || "").toLowerCase())) return <Navigate to="/" replace />;
  return <BaddieProfile expanded={expanded} />;
}