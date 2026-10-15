import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import BaddieVibes from "@/pages/BaddieVibes";
import VibesTrial from "@/pages/VibesTrial";
import BaddieProfile from "@/pages/BaddieProfile";
import { VIBES_REDIRECTS, vibesRoutePath } from "@/lib/vibesRoutes";

const PAGES = { "/vibes": BaddieVibes, "/vibes-trial": VibesTrial };
export default function VibesRoutePage() {
  const location = useLocation();
  const path = vibesRoutePath(location.pathname);
  const target = VIBES_REDIRECTS[path];
  if (target) return <Navigate to={{ pathname: target, search: location.search, hash: location.hash }} replace />;
  const Page = PAGES[path];
  // Feature paths are dispatched before the username component ever mounts.
  return Page ? <Page /> : <BaddieProfile />;
}