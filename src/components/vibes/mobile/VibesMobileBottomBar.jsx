import React from "react";
import MobileAppTabs from "@/components/mobile/MobileAppTabs";

export default function VibesMobileBottomBar({ unreadMessages = 0 }) {
  return <MobileAppTabs unreadMessages={unreadMessages} />;
}