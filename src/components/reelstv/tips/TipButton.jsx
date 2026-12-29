import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Wallet } from "lucide-react";
import { base44 } from "@/api/base44Client";
import StripeTipSheet from "./StripeTipSheet";
import "./tips.css";

// A Tip button that only appears when Stripe says the creator can actually be
// paid. Viewers see nothing otherwise; the creator themselves sees a link to set
// payouts up instead of a tip button.
export default function TipButton({ username, displayName, viewer, reelId, compact = false, label = "Tip" }) {
  const [status, setStatus] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!username) return undefined;
    let alive = true;
    base44.functions.invoke("stripeConnectOnboarding", { action: "public_status", username })
      .then((response) => {
        if (alive) setStatus(response.data || { eligible: false });
      })
      .catch(() => {
        if (alive) setStatus({ eligible: false });
      });
    return () => {
      alive = false;
    };
  }, [username]);

  if (!username || !status) return null;

  const isOwner = !!viewer?.id && status.owner_user_id === viewer.id;

  if (isOwner) {
    if (status.eligible) return null;
    return (
      <Link to="/creator/earnings" className={`tip-setup${compact ? " tip-btn-sm" : ""}`}>
        <Wallet size={14} aria-hidden="true" /> Set up payouts
      </Link>
    );
  }

  if (!status.eligible) return null;

  return (
    <>
      <button
        type="button"
        className={`tip-btn${compact ? " tip-btn-sm" : ""}`}
        onClick={() => setOpen(true)}
      >
        <Heart size={14} aria-hidden="true" /> {label}
      </button>
      <StripeTipSheet
        open={open}
        onClose={() => setOpen(false)}
        username={status.username || username}
        displayName={displayName}
        viewer={viewer}
        reelId={reelId}
        presets={status.presets_cents}
        minCents={status.min_cents}
        maxCents={status.max_cents}
        currency={status.currency}
        live={status.live}
      />
    </>
  );
}