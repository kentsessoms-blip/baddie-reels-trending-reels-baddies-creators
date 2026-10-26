import React from "react";
import { MessageCircle } from "lucide-react";
import { Image } from "@/components/ui/image";

function when(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

export default function VibesInboxList({ items, onOpen, activeId = "" }) {
  if (!items?.length) {
    return (
      <div className="vf-notice">
        <MessageCircle className="mb-2 h-5 w-5" />
        <p>No conversations yet. Follow a creator, open their profile and tap Message to start one.</p>
      </div>
    );
  }
  return (
    <div className="vf-inbox">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onOpen(item.id)}
          aria-current={item.id === activeId ? "true" : undefined}
          className={["vf-inbox-row", item.unread ? "vf-inbox-row-unread" : "", item.id === activeId ? "vf-inbox-row-active" : ""].filter(Boolean).join(" ")}
        >
          <span className="vf-inbox-avatar">
            {item.other?.photo_url
              ? <Image src={item.other.photo_url} alt={item.other.display_name} className="h-full w-full" fittingType="fill" />
              : <span className="vf-inbox-initial">{(item.other?.display_name || "B").charAt(0).toUpperCase()}</span>}
          </span>
          <span className="vf-inbox-copy">
            <span className="vf-inbox-name">
              {item.other?.display_name || "A Baddie"}
              {item.other?.username ? <em>@{item.other.username}</em> : null}
            </span>
            <span className="vf-inbox-preview">{item.preview || "No messages yet"}</span>
          </span>
          {item.unread ? <span className="vf-inbox-dot" aria-label="Unread" /> : null}
          <span className="vf-inbox-time">{when(item.last_message_at)}</span>
        </button>
      ))}
    </div>
  );
}