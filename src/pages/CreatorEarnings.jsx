import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Heart, Loader2, Repeat, TrendingUp, Wallet } from "lucide-react";
import { base44 } from "@/api/base44Client";
import EarningsStatCard from "@/components/reelstv/earnings/EarningsStatCard";
import EarningsRankPanel from "@/components/reelstv/earnings/EarningsRankPanel";
import EarningsTipsPanel from "@/components/reelstv/earnings/EarningsTipsPanel";
import PayoutSettingsPanel from "@/components/reelstv/earnings/PayoutSettingsPanel";
import { money } from "@/components/reelstv/earnings/format";
import "@/components/reelstv/earnings/creator-earnings.css";

// A creator's own earnings view. All figures come from the getCreatorEarnings
// function, which reads only payment-confirmed records.
export default function CreatorEarnings() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await base44.functions.invoke("getCreatorEarnings", {});
        if (active) setData(response.data);
      } catch (err) {
        if (active) setError(err?.response?.data?.error || "Unable to load your earnings right now.");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const back = data?.creator?.username ? `/reels-tv/creator/${data.creator.username}` : "/dashboard";
  const tips = data?.tips;
  const windowDays = tips?.window_days || 30;

  return (
    <div className="rtv ce-page">
      <div className="ce-wrap">
        <Link to={back} className="ce-back">
          <ArrowLeft size={14} aria-hidden="true" /> {data?.creator?.username ? "Back to your page" : "Back to dashboard"}
        </Link>

        <h1 className="ce-title">Creator earnings</h1>
        <p className="ce-sub">
          {data?.creator?.display_name
            ? `What fans have paid @${data.creator.username}, and where you rank.`
            : "What fans have paid you, and where you rank."}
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
                label="Total tips"
                value={money(tips.all_time_cents)}
                sub={`${tips.all_time_count} paid ${tips.all_time_count === 1 ? "tip" : "tips"}`}
              />
              <EarningsStatCard
                icon={TrendingUp}
                label={`Last ${windowDays} days`}
                value={money(tips.window_cents)}
                sub={`${tips.window_count} ${tips.window_count === 1 ? "tip" : "tips"} in this period`}
              />
              <EarningsStatCard
                icon={Heart}
                label="Average tip"
                value={money(tips.average_cents)}
                sub="Across every paid tip"
              />
              <EarningsStatCard
                icon={Repeat}
                label="Subscription revenue"
                value={money(data.subscription.revenue_cents)}
                sub="Fan subscriptions aren't sold yet, so no subscription revenue is attributed to you."
                accent
              />
            </div>

            <EarningsRankPanel ranking={data.ranking} windowDays={windowDays} />

            <EarningsTipsPanel tips={tips} />

            <PayoutSettingsPanel tips={tips} />

            <p className="ce-fine">
              Tips are collected through BaddieLink's Base44 Payments account and appear here only once the payment
              is confirmed. Payouts to creators are handled by the BaddieLink team. Subscription revenue will show
              once fan subscriptions to creators are sold.
            </p>
          </>
        )}
      </div>
    </div>
  );
}