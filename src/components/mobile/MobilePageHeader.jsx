import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import useMobileLayout from "@/hooks/useMobileLayout";
import "@/components/mobile/mobile-header.css";

// Full-bleed screens (feeds, players, tap and QR redirects) own their whole
// viewport and already carry their own top bar, so the shared header stays out.
const HIDDEN_PREFIXES = ["/vibes", "/vibe/", "/reels", "/short/", "/t/", "/m/", "/trucker/", "/baddielink", "/people/find"];

const TITLES = {
  "/reels-tv/plans": "Memberships",
  "/reels-tv/places": "Baddies Worldwide",
  "/order": "Order a card",
  "/order/success": "Order confirmed",
  "/page-designer": "Page designer",
  "/nfc-pairing": "NFC pairing",
  "/billing/thank-you": "Thank you",
  "/admin": "Admin",
  "/admin/members": "Members",
  "/admin/moderation": "Moderation",
  "/admin/trials": "Trials",
  "/admin/orders": "Orders",
  "/admin/segments": "Segments",
  "/admin/tools": "Tools",
  "/admin/baddest-baddie": "Baddest Baddie admin",
  "/baddest-baddie/enter": "Enter Baddest Baddie",
  "/baddest-baddie/leaderboard": "Leaderboard",
  "/shorts/create": "Create a reel",
  "/onboarding": "Set up your page",
};

function humanize(value) {
  return String(value || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function titleFor(pathname) {
  if (TITLES[pathname]) return TITLES[pathname];
  if (/^\/(baddiepages|page|link)\//.test(pathname)) return "Baddie Page";
  if (pathname.startsWith("/baddest-baddie/vote/")) return "Vote";
  if (pathname.startsWith("/baddest-baddie/entry/")) return "Entry";
  if (pathname.startsWith("/admin/")) return humanize(pathname.split("/")[2]);
  const last = pathname.split("/").filter(Boolean).pop();
  return humanize(last) || "Back";
}

function parentFor(pathname) {
  const parts = pathname.split("/").filter(Boolean);
  parts.pop();
  return parts.length ? `/${parts.join("/")}` : "/";
}

// Shared mobile header for child routes: a 44px back control and the page
// title. Root screens keep their own masthead wordmark, so no header is shown
// there. Desktop (>=1024px) is untouched: the component renders nothing.
export default function MobilePageHeader() {
  const mobile = useMobileLayout(1023);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (!mobile) return null;
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length < 2) return null;
  if (HIDDEN_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix))) return null;

  const goBack = () => {
    const index = window.history.state?.idx;
    if (typeof index === "number" && index > 0) navigate(-1);
    else navigate(parentFor(pathname));
  };

  return (
    <header className="mobile-page-header">
      <button type="button" className="mobile-page-header-back" onClick={goBack} aria-label="Go back">
        <ArrowLeft size={20} aria-hidden="true" />
      </button>
      <h1 className="mobile-page-header-title">{titleFor(pathname)}</h1>
    </header>
  );
}