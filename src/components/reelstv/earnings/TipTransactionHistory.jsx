import React from "react";
import { ChevronDown } from "lucide-react";
import { money } from "@/lib/tipMoney";

const STATUS_LABEL = {
  pending: "Pending",
  paid: "Paid",
  refunded: "Refunded",
  partially_refunded: "Partly refunded",
  disputed: "Disputed",
  canceled: "Canceled",
  failed: "Failed",
};

// Tips that actually reached the creator, so the running total never counts a
// pending or refunded payment as income.
const RECEIVED_STATUSES = new Set(["paid", "partially_refunded"]);

function fullDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

// Every tip the creator has received, newest first. The date and the amount are
// the two things they scan for; each row opens for the fee breakdown and receipt.
export default function TipTransactionHistory({ tips = [], currency = "usd", truncated = false }) {
  const received = tips.filter((tip) => RECEIVED_STATUSES.has(tip.status));
  const receivedTotal = received.reduce((sum, tip) => sum + Number(tip.amount_cents || 0), 0);

  return (
    <div className="ce-tx">
      {tips.length > 0 && (
        <div className="ce-tx-summary">
          <p className="ce-tx-total">{money(receivedTotal, currency)}</p>
          <p className="ce-tx-count">
            received from {received.length} paid {received.length === 1 ? "tip" : "tips"} · {tips.length} in total
          </p>
        </div>
      )}

      {tips.length === 0 ? (
        <p className="ce-empty">
          No tips yet. When someone tips you through Stripe it appears here with its date, amount and status.
        </p>
      ) : (
        <ul className="ce-tx-list">
          {tips.map((tip) => (
            <li key={tip.id} className="ce-tx-row">
              <details>
                <summary className="ce-tx-main">
                  <span className="ce-tx-date">{fullDate(tip.paid_at || tip.created_date)}</span>
                  <span className="ce-tx-who">
                    {tip.supporter ? `From ${tip.supporter}` : "A fan tip"}
                    {tip.message ? <em>“{tip.message}”</em> : null}
                  </span>
                  <span className="ce-tx-amount">{money(tip.amount_cents, tip.currency)}</span>
                  <span className={`ce-tx-status is-${tip.status}`}>
                    {STATUS_LABEL[tip.status] || tip.status}
                  </span>
                  <ChevronDown size={14} className="ce-tx-chev" aria-hidden="true" />
                </summary>

                <dl className="ce-tx-detail">
                  <div>
                    <dt>Gross</dt>
                    <dd>{money(tip.amount_cents, tip.currency)}</dd>
                  </div>
                  <div>
                    <dt>Platform fee</dt>
                    <dd>{money(tip.platform_fee_cents, tip.currency)}</dd>
                  </div>
                  <div>
                    <dt>Stripe fee</dt>
                    <dd>{money(tip.stripe_fee_cents, tip.currency)}</dd>
                  </div>
                  <div>
                    <dt>Your net</dt>
                    <dd>{money(tip.creator_net_cents, tip.currency)}</dd>
                  </div>
                  {Number(tip.refunded_cents) > 0 && (
                    <div>
                      <dt>Refunded</dt>
                      <dd>{money(tip.refunded_cents, tip.currency)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Mode</dt>
                    <dd className="ce-tx-mode">{tip.mode}</dd>
                  </div>
                </dl>

                {tip.receipt_url && (
                  <a className="ce-tx-receipt" href={tip.receipt_url} target="_blank" rel="noreferrer">
                    View Stripe receipt
                  </a>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}

      {truncated && <p className="ce-tx-fine">Showing your most recent 500 tips.</p>}
    </div>
  );
}