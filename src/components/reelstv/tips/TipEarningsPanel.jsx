import React from "react";
import { AlertTriangle, ArrowUpRight, Receipt } from "lucide-react";
import { money } from "@/lib/tipMoney";
import TipTransactionHistory from "@/components/reelstv/earnings/TipTransactionHistory";
import "./tips.css";

// Every tip the creator has received, as a transaction history they can scan by
// date and amount, plus the payouts Stripe has made to their account and
// anything refunded or disputed.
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
            <Receipt size={13} aria-hidden="true" /> Transaction history
          </p>
          <p className="ce-payout-lead">
            Every tip you have received, newest first. A tip only counts once Stripe confirms the payment; open a row
            for its fee breakdown.
          </p>
        </div>
      </div>

      {data?.stripe_error && <p className="tip-banner">{data.stripe_error}</p>}

      <TipTransactionHistory tips={tips} currency={currency} truncated={data?.totals?.truncated} />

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