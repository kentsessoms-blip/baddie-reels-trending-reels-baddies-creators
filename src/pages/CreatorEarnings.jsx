import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Heart, Loader2, ShieldAlert, Wallet } from "lucide-react";
import { base44 } from "@/api/base44Client";
import EarningsStatCard from "@/components/reelstv/earnings/EarningsStatCard";
import EarningsRankPanel from "@/components/reelstv/earnings/EarningsRankPanel";
import PayoutSettingsPanel from "@/components/reelstv/earnings/PayoutSettingsPanel";
import TipEarningsPanel from "@/components/reelstv/tips/TipEarningsPanel";
import { money } from "@/lib/tipMoney";
import "@/components/reelstv/earnings/creator-earnings.css";

// A creator's own earnings view.
//
// Tip money comes from getCreatorTipEarnings, which reads the connected Stripe
// account and the payment-confirmed tip records. Ranking still comes from
// getCreatorEarnings and is shown only when it loads.
export default function CreatorEarnings() {
  const [data, setData] = useState(null);
  const [rank, setRank] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const response = await base44.functions.invoke("getCreatorTipEarnings", {});
        if (alive) setData(response.data);
      } catch (err) {
        if (alive) setError(err?.response?.data?.error || "Unable to load your earnings right now.");
      }
    })();
    base44.functions
      .invoke("getCreatorEarnings", {})
      .then((response) => {
        if (alive) setRank(response.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const back = data?.creator?.username ? `/reels-tv/creator/${data.creator.username}` : "/dashboard";
  const totals = data?.totals || {};
  const balance = data?.balance || {};
  const currency = balance.currency || data?.platform?.currency || "usd";
  const windowDays = rank?.tips?.window_days || 30;

  return (
    <div className="rtv ce-page">
      <div className="ce-wrap">
        <Link to={back} className="ce-back">
          <ArrowLeft size={14} aria-hidden="true" /> {data?.creator?.username ? "Back to your page" : "Back to dashboard"}
        </Link>

        <h1 className="ce-title">Creator earnings</h1>
        <p className="ce-sub">
          {data?.creator?.username
            ? `What fans have tipped @${data.creator.username}, and what Stripe is holding for you.`
            : "What fans have tipped you, and what Stripe is holding for you."}
        </p>

        {!data && !error && (
          <div className="ce-loading" role="status">
            <Loader2 size={20} className="animate-spin" aria-hidden="true" />
            Loading your earnings
          </div>
        )}

        {error && (
          <p className="ce-error" role="alert">
            {error}
          </p>
        )}

        {data && (
          <>
            <div className="ce-stats">
              <EarningsStatCard
                icon={Wallet}
                label="Available balance"
                value={money(balance.available_cents, currency)}
                sub="Cleared and ready for Stripe to pay out"
              />
              <EarningsStatCard
                icon={Clock}
                label="Pending balance"
                value={money(balance.pending_cents, currency)}
                sub="Still clearing in Stripe"
              />
              <EarningsStatCard
                icon={Heart}
                label="Tips received"
                value={money(totals.paid_gross_cents, currency)}
                sub={`${totals.paid_count || 0} paid ${totals.paid_count === 1 ? "tip" : "tips"}${
                  totals.pending_count ? ` · ${totals.pending_count} awaiting confirmation` : ""
                }`}
              />
              <EarningsStatCard
                icon={ShieldAlert}
                label="Refunded & disputed"
                value={money((totals.refunded_cents || 0) + (totals.disputed_cents || 0), currency)}
                sub="Taken back by a refund or a card dispute"
                accent
              />
            </div>

            <PayoutSettingsPanel />

            <TipEarningsPanel data={data} />

            {rank?.ranking && <EarningsRankPanel ranking={rank.ranking} windowDays={windowDays} />}

            <p className="ce-fine">
              Tips are collected by Stripe on your connected account and appear here only after Stripe confirms the
              payment. Stripe's processing fee is covered by the platform fee, so your net is the gross tip minus the
              platform fee shown on each row. Tips support you directly and are not charitable donations.
            </p>
          </>
        )}
      </div>
    </div>
  );
}