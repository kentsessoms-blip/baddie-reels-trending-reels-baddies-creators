import React, { useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useVibeNotifications from "@/components/notifications/useVibeNotifications";
import useVibeNotificationEvents from "@/components/notifications/useVibeNotificationEvents";
import VibesNotificationsSheet from "@/components/vibes/feed/VibesNotificationsSheet";

export default function MobileNotificationCenter({ user, iconOnly = false, initialOpen = false, onClose }) {
  const [open, setOpen] = useState(initialOpen);
  const notices = useVibeNotifications(user);
  useVibeNotificationEvents(user);
  const navigate = useNavigate();
  const close = () => { setOpen(false); onClose?.(); };
  return <>
    <button type="button" className={open ? "mobile-app-tab mobile-app-tab-active" : "mobile-app-tab"} onClick={() => setOpen(true)} aria-label={notices.unread ? `Notifications, ${notices.unread} unread` : "Notifications"} aria-haspopup="dialog" aria-expanded={open}>
      <span className="relative"><Bell size={21} aria-hidden="true" />{notices.unread > 0 && <span className="mobile-app-badge" aria-hidden="true">{notices.unread > 99 ? "99+" : notices.unread}</span>}</span>
      {!iconOnly && <span>Alerts</span>}
    </button>
    <VibesNotificationsSheet open={open} onClose={close} user={user}
      onOpenConversation={(id) => { close(); navigate(`/messages?thread=${encodeURIComponent(id)}`); }}
      onOpenProfile={(username) => { close(); navigate(`/${encodeURIComponent(username)}`); }} />
  </>;
}