import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { base44 } from "@/api/base44Client";

function money(cents) {
  const value = Number(cents) / 100;
  return `$${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

function when(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// Shown only to the creator on their own page: what actually arrived. Paid tips
// are written by the payment webhook, never by the browser.
export default function CreatorTipsPanel({ profile, viewer }) {
  const isOwner = !!viewer?.id && viewer.id === profile?.created_by_id;
  const [tips, setTips] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    if (!isOwner) return undefined;
    let active = true;
    (async () => {
      const page = await base44.entities.CreatorTip.filter(
        { creator_user_id: viewer.id, status: "paid" },
        { sort: "-paid_at", limit: 100 },
      );
      if (!active) return;
      setTips(page.items || []);
      setHasMore(!!page.has_more);
    })();
    return () => {
      active = false;
    };
  }, [isOwner, viewer?.id]);

  if (!isOwner || !tips) return null;

  const total = tips.reduce((sum, tip) => sum + Number(tip.amount_cents || 0), 0);

  return (
    <section className="rtv-tips-panel" aria-labelledby="rtv-tips-panel-title">
      <div className="rtv-tips-head">
        <h2 id="rtv-tips-panel-title" className="rtv-tips-title">
          <Heart size={15} aria-hidden="true" /> Tips received
        </h2>
        <p className="rtv-tips-total">
          {money(total)}
          <span> from {tips.length} {tips.length === 1 ? "tip" : "tips"}</span>
        </p>
      </div>

      {tips.length === 0 ? (
        <p className="rtv-tips-empty">
          No tips yet. Fans see a Tip button on this page and get a confirmed tip here once payment settles.
        </p>
      ) : (
        <ul className="rtv-tips-list">
          {tips.slice(0, 5).map((tip) => (
            <li key={tip.id} className="rtv-tip-row">
              <span className="rtv-tip-amount">{money(tip.amount_cents)}</span>
              <span className="rtv-tip-note">
                {tip.message || (tip.tipper_display_name ? `From ${tip.tipper_display_name}` : "A fan tip")}
              </span>
              <span className="rtv-tip-date">{when(tip.paid_at || tip.created_date)}</span>
            </li>
          ))}
        </ul>
      )}

      <Link to="/creator/earnings" className="rtv-tips-link">
        Open your earnings dashboard →
      </Link>

      <p className="rtv-tips-fine">
        {hasMore ? "Showing your latest 100 tips. " : ""}
        Tips are collected through BaddieLink's Base44 Payments account; payouts to creators are handled by the
        BaddieLink team.
      </p>
    </section>
  );
}