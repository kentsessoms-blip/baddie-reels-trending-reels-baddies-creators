import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import useMobileLayout from "@/hooks/useMobileLayout";
import MobileAppTabs from "@/components/mobile/MobileAppTabs";
import MobileSelectDrawer from "@/components/mobile/MobileSelectDrawer";
import MobilePullRefresh from "@/components/mobile/MobilePullRefresh";
import "@/components/mobile/mobile-app.css";

export default function MobileAppEnhancements() {
  const mobile = useMobileLayout();
  const phone = useMobileLayout(767);
  const { pathname } = useLocation();
  useEffect(() => {
    document.body.classList.toggle("mobile-app-shell", mobile);
    return () => document.body.classList.remove("mobile-app-shell");
  }, [mobile]);
  if (!mobile) return null;
  return <>
    {!(phone && pathname === "/vibes") && <MobileAppTabs />}
    <MobileSelectDrawer key={pathname} />
    <MobilePullRefresh key={pathname} />
  </>;
}