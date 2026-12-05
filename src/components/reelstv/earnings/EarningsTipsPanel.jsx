import React from "react";
import { Heart } from "lucide-react";
import { money, when } from "@/components/reelstv/earnings/format";

export default function EarningsTipsPanel({ tips }) {
  const recent = tips?.recent || [];
  const supporters = tips?.supporters || [];

  return (
    <section className="ce-card ce-tips" aria-labelledby="ce-tips-title">
      <p className="ce-stat-label" id="ce-tips-title">
        <Heart size={13} aria-hidden="true" /> Recent tips
      </p>

      {recent.length === 0 ? (
        <p className="ce-empty">
          No tips yet. Fans see a Tip button on your creator page, and a tip appears here the moment payment
          settles.
        </p>
      ) : (
        <ul className="ce-tip-list">
          {recent.map((tip) => (
            <li key={tip.id} className="ce-tip-row">
              <span className="ce-tip-amount">{money(tip.amount_cents)}</span>
              <span className="ce-tip-note">
                {tip.message || (tip.tipper_name ? `From ${tip.tipper_name}` : "A fan tip")}
              </span>
              <span className="ce-tip-date">{when(tip.paid_at)}</span>
            </li>
          ))}
        </ul>
      )}

      {supporters.length > 0 && (
        <>
          <p className="ce-stat-label ce-supporters-title">Top supporters</p>
          <ul className="ce-supporter-list">
            {supporters.map((supporter, index) => (
              <li key={`${supporter.name}-${index}`} className="ce-supporter-row">
                <span className="ce-supporter-name">{supporter.name || "A fan"}</span>
                <span className="ce-supporter-meta">
                  {money(supporter.cents)} · {supporter.count} {supporter.count === 1 ? "tip" : "tips"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}