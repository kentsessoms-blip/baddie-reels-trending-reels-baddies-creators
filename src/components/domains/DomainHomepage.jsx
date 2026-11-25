import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const Home = React.lazy(() => import("@/pages/Home"));
const BaddieTap = React.lazy(() => import("@/pages/BaddieTap"));
const BaddieId = React.lazy(() => import("@/pages/BaddieId"));
const BaddieTapIn = React.lazy(() => import("@/pages/BaddieTapIn"));
const BaddiePages = React.lazy(() => import("@/pages/BaddiePages"));
const BaddieTrucker = React.lazy(() => import("@/pages/BaddieTrucker"));
const BaddieReelsLanding = React.lazy(() => import("@/pages/BaddieReelsLanding"));

export default function DomainHomepage() {
  const location = useLocation();
  const hostname = window.location.hostname.toLowerCase().replace(/^www\./, "");
  // This component is mounted only at /; deep links are never rewritten.
  const redirect = (pathname) => <Navigate to={{ pathname, search: location.search, hash: location.hash }} replace />;
  switch (hostname) {
    case "baddietrucker.com":
    case "baddietruckers.com": return <BaddieTrucker />;
    case "baddiereels.com":
    case "baddiereels.base44.app": return <BaddieReelsLanding />;
    case "baddievibes.tv": return redirect("/vibes");
    case "baddiepage.com":
    case "baddiepage.base44.app": return <BaddiePages />;
    case "baddietap.com": return <BaddieTap />;
    case "baddiestapin.com": return <BaddieTapIn />;
    case "baddietag.com": return redirect("/tap");
    case "baddielink.me": return <Home />;
    case "baddie.id": return <BaddieId />;
    case "baddie.miami": return redirect("/florida/miami");
    default: return <Home />;
  }
}