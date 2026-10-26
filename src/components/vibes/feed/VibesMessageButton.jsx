import React from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";

// "Message" on a creator's profile. A conversation only exists once the follower
// rule is met, so this hands the profile to the BaddieVibes inbox, which checks
// the follow relationship with the server before offering the composer.
export default function VibesMessageButton({ profile, viewer, className }) {
  const navigate = useNavigate();
  const isSelf = viewer?.id && profile?.created_by_id === viewer.id;
  if (!profile?.id || isSelf) return null;

  const onClick = () => {
    if (!viewer) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    navigate("/vibes", {
      state: {
        messageTarget: {
          profile_id: profile.id,
          target_user_id: profile.created_by_id,
          username: profile.username || "",
          display_name: profile.display_name || profile.username || "",
          photo_url: profile.photo_url || "",
        },
      },
    });
  };

  return (
    <button type="button" onClick={onClick} className={className}>
      <MessageCircle className="h-3.5 w-3.5" />
      Message
    </button>
  );
}