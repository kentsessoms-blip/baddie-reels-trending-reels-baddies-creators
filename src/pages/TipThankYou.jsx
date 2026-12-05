import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock, Loader2, ReceiptText } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { money } from "@/lib/tipMoney";
import "@/components/reelstv/tips/tips.css";

// The supporter's own receipt after a tip. It shows what Stripe recorded and
// never claims a payment succeeded before the webhook has confirmed it.
export default function TipThankYou() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setError("This page needs the payment reference Stripe sends you back with.");
      setLoading(false);
      return;
    }
    let alive = true;
    base44.functions.invoke("stripeTipReceipt", { session_id: sessionId })
      .then((response) => {
        if (alive) setReceipt(response.data?.receipt || null);
      })
      .catch((err) => {
        if (alive) setError(err?.response?.data?.error || "Unable to load that receipt.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [sessionId]);

  const paid = receipt?.status === "paid";

  return (
    <div className="rtv" style={{ minHeight: "100vh", background: "#0b0b0d" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "40px 20px 60px", color: "#fff" }}>
        <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#b9b5b8", fontSize: 13, textDecoration: "none" }}>
          <ArrowLeft size={14} aria-hidden="true" /> Baddie Reels
        </Link>

        <h1 style={{ margin: "22px 0 6px", fontSize: 28, fontWeight: 800 }}>Tip receipt</h1>

        {loading && (
          <p style={{ display: "flex", alignItems: "center", gap: 8, color: "#b9b5b8" }} role="status">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Checking the payment
          </p>
        )}

        {error && <p className="tip-banner" role="alert">{error}</p>}

        {receipt && (
          <div style={{ marginTop: 18, padding: 20, border: "1px solid rgba(255,255,255,.14)", borderRadius: 16, background: "#121214" }}>
            <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontWeight: 700 }}>
              {paid ? <CheckCircle2 size={17} aria-hidden="true" /> : <Clock size={17} aria-hidden="true" />}
              {paid ? "Payment confirmed" : "Payment not confirmed yet"}
            </p>
            <p style={{ margin: "10px 0 0", fontSize: 30, fontWeight: 800 }}>
              {money(receipt.amount_cents, receipt.currency)}
            </p>
            <p style={{ margin: "4px 0 0", color: "#b9b5b8", fontSize: 14 }}>
              Tip to @{receipt.creator_username}
            </p>
            {receipt.message && (
              <p style={{ margin: "14px 0 0", padding: "10px 12px", borderRadius: 12, background: "rgba(255,255,255,.05)", fontSize: 14 }}>
                “{receipt.message}”
              </p>
            )}
            {!paid && (
              <p style={{ margin: "12px 0 0", color: "#b9b5b8", fontSize: 13 }}>
                Stripe hasn't confirmed this payment yet. If money left your card, it will confirm shortly; nothing
                is counted for the creator until it does.
              </p>
            )}
            {receipt.receipt_url && (
              <p style={{ margin: "16px 0 0" }}>
                <a href={receipt.receipt_url} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#ff1493", fontWeight: 700, fontSize: 13, textDecoration: "none" }}>
                  <ReceiptText size={14} aria-hidden="true" /> Open the Stripe receipt
                </a>
              </p>
            )}
            <p style={{ margin: "16px 0 0", color: "#8f8b8e", fontSize: 11, lineHeight: 1.6 }}>
              Tips support creators directly. They are not charitable donations, are not tax-deductible, and do not
              buy goods, services or a verified badge. Refunds and chargebacks are handled by Stripe under its
              policies.
            </p>
            <p style={{ margin: "10px 0 0", color: "#8f8b8e", fontSize: 11 }}>
              Reference: {sessionId.slice(0, 18)}…
            </p>
          </div>
        )}

        {receipt?.creator_username && (
          <p style={{ marginTop: 18 }}>
            <Link to={`/reels-tv/creator/${receipt.creator_username}`} style={{ color: "#ff1493", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>
              Back to @{receipt.creator_username}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}