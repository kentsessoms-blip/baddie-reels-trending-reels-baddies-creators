import React from "react";
import { AlertTriangle, ArrowUpRight, Banknote } from "lucide-react";
import { money } from "@/lib/tipMoney";
import "./tips.css";

const STATUS_LABEL = {
  pending: "Pending",
  paid: "Paid",
  refunded: "Refunded",
  partially_refunded: "Partly refunded",
  disputed: "Disputed",
  canceled: "Canceled",
  failed: "Failed",
};

function when(tip) {
  const stamp = tip.paid_at || tip.created_date;
  if (!stamp) return "—";
  const date = new Date(stamp);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

// Every tip the creator has received, with what it settled to, plus the payouts
// Stripe has made to their account and anything refunded or disputed.
export default function TipEarningsPanel({ data }) {
  const tips = data?.tips || [];
  const payouts = data?.payouts || [];
  const currency = data?.balance?.currency || "usd";
  const disputes = tips.filter((tip) => tip.status === "disputed" || tip.dispute_status);

  return (
    <section className="ce-card" aria-labelledby="ce-tips-title">
      <div className="ce-payout-head">
        <div>
          <p className="ce-stat-label" id="ce-tips-title">
            <Banknote size={13} aria-hidden="true" /> Tip history
          </p>
          <p className="ce-payout-lead">
            Each tip shows the gross amount, the platform fee, Stripe's fee and what reached you. A tip only counts
            once Stripe confirms the payment.
          </p>
        </div>
        {data?.totals?.truncated && <span className="tip-muted">Showing the most recent 500</span>}
      </div>

      {data?.stripe_error && <p className="tip-banner">{data.stripe_error}</p>}

      {tips.length === 0 ? (
        <p className="tip-muted">
          No tips yet. When someone tips you through Stripe it appears here with its status.
        </p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="tip-history">
            <thead>
              <tr>
                <th>Date</th>
                <th>Supporter</th>
                <th className="num">Gross</th>
                <th className="num">Platform fee</th>
                <th className="num">Stripe fee</th>
                <th className="num">Your net</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tips.map((tip) => (
                <tr key={tip.id}>
                  <td>{when(tip)}</td>
                  <td>
                    {tip.supporter || "Guest"}
                    {tip.message && <p className="tip-muted" style={{ margin: "4px 0 0" }}>“{tip.message}”</p>}
                  </td>
                  <td className="num">{money(tip.amount_cents, tip.currency)}</td>
                  <td className="num">{money(tip.platform_fee_cents, tip.currency)}</td>
                  <td className="num">{money(tip.stripe_fee_cents, tip.currency)}</td>
                  <td className="num">{money(tip.creator_net_cents, tip.currency)}</td>
                  <td>
                    <span className={`tip-chip is-${tip.status}`}>{STATUS_LABEL[tip.status] || tip.status}</span>
                    <p className="tip-muted" style={{ margin: "4px 0 0", textTransform: "uppercase", letterSpacing: 1 }}>
                      {tip.mode}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {disputes.length > 0 && (
        <div className="tip-banner" role="alert">
          <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
            <AlertTriangle size={14} aria-hidden="true" /> {disputes.length} payment
            {disputes.length === 1 ? "" : "s"} disputed or under review
          </p>
          <p style={{ margin: "6px 0 0" }}>
            Stripe handles chargebacks with the card network. Respond in your Stripe dashboard; anything recovered
            returns to your balance automatically.
          </p>
        </div>
      )}

      <div style={{ marginTop: 22 }}>
        <p className="ce-stat-label">
          <ArrowUpRight size={13} aria-hidden="true" /> Payouts to your bank
        </p>
        {payouts.length === 0 ? (
          <p className="tip-muted">
            No payouts yet. Stripe pays out automatically on your account's schedule once your balance clears.
          </p>
        ) : (
          <ul className="tip-payouts">
            {payouts.map((payout) => (
              <li key={payout.id}>
                <span>
                  {payout.arrival_date ? new Date(payout.arrival_date).toLocaleDateString() : "Scheduled"}
                  <span className="tip-muted" style={{ marginLeft: 8, textTransform: "capitalize" }}>
                    {payout.status.replace(/_/g, " ")}
                  </span>
                </span>
                <strong>{money(payout.amount_cents, payout.currency)}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}