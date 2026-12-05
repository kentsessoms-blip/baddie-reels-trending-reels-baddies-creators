import React, { useEffect, useState } from "react";
import { AlertCircle, Banknote, ExternalLink, Loader2, Lock, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { money } from "@/lib/tipMoney";
import "@/components/reelstv/tips/tips.css";

// Stripe Connect Express supports these countries for connected accounts.
const COUNTRIES = [
  { code: "US", label: "United States" },
  { code: "CA", label: "Canada" },
  { code: "GB", label: "United Kingdom" },
  { code: "IE", label: "Ireland" },
  { code: "AU", label: "Australia" },
  { code: "NZ", label: "New Zealand" },
  { code: "FR", label: "France" },
  { code: "DE", label: "Germany" },
  { code: "ES", label: "Spain" },
  { code: "IT", label: "Italy" },
  { code: "NL", label: "Netherlands" },
  { code: "BE", label: "Belgium" },
  { code: "AT", label: "Austria" },
  { code: "PT", label: "Portugal" },
  { code: "DK", label: "Denmark" },
  { code: "SE", label: "Sweden" },
  { code: "NO", label: "Norway" },
  { code: "FI", label: "Finland" },
  { code: "CH", label: "Switzerland" },
  { code: "SG", label: "Singapore" },
  { code: "HK", label: "Hong Kong" },
  { code: "JP", label: "Japan" },
  { code: "MX", label: "Mexico" },
  { code: "BR", label: "Brazil" },
  { code: "AE", label: "United Arab Emirates" },
];

const STATUS = {
  not_started: { label: "Not started", tone: "is-review" },
  pending: { label: "Pending verification", tone: "is-review" },
  active: { label: "Active", tone: "is-ok" },
  restricted: { label: "Restricted", tone: "is-warn" },
  disabled: { label: "Disabled", tone: "is-warn" },
};

// Settings > Set up payouts. Identity, country and bank details are collected by
// Stripe's hosted onboarding; this app only keeps the account id and the status
// Stripe reports back.
export default function PayoutSettingsPanel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [country, setCountry] = useState("US");

  const load = async (action = "status") => {
    setError("");
    try {
      const response = await base44.functions.invoke("stripeConnectOnboarding", { action, country });
      setData(response.data);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Unable to reach Stripe right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connect = params.get("connect");
    load(connect === "done" || connect === "refresh" ? "refresh" : "status");
  }, []);

  const go = async (action) => {
    setBusy(action);
    setError("");
    try {
      const response = await base44.functions.invoke("stripeConnectOnboarding", { action, country });
      const url = response?.data?.url;
      if (url) {
        window.location.href = url;
        return;
      }
      setData(response.data);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Unable to reach Stripe right now.");
    } finally {
      setBusy("");
    }
  };

  const account = data?.account || { status: "not_started" };
  const platform = data?.platform || {};
  const status = STATUS[account.status] || STATUS.not_started;
  const keyMissing = platform.key_mode === "missing";

  return (
    <section className="ce-card ce-payout" aria-labelledby="ce-payout-title">
      <div className="ce-payout-head">
        <div>
          <p className="ce-stat-label" id="ce-payout-title">
            <Banknote size={13} aria-hidden="true" /> Set up payouts
          </p>
          <p className="ce-payout-lead">
            Tips are paid straight to your own Stripe account. Stripe verifies your identity, country and bank
            details, and pays out on its own schedule.
          </p>
        </div>
        {!loading && <span className={`ce-payout-status ${status.tone}`}>{status.label}</span>}
      </div>

      {loading ? (
        <div className="ce-loading" role="status">
          <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Checking your Stripe account
        </div>
      ) : (
        <>
          {keyMissing && (
            <p className="tip-banner" role="alert">
              Stripe isn't connected on this app yet, so payouts can't be set up. The owner needs to add the Stripe
              key and the Connect webhook before creators can onboard.
            </p>
          )}

          {!keyMissing && account.status === "not_started" && (
            <div className="ce-payout-form">
              <label className="ce-payout-field ce-payout-wide">
                <span>Country where you'll receive payouts</span>
                <select value={country} onChange={(event) => setCountry(event.target.value)}>
                  {COUNTRIES.map((option) => (
                    <option key={option.code} value={option.code}>{option.label}</option>
                  ))}
                </select>
              </label>
              <p className="tip-muted">
                Stripe supports these countries for creator accounts. If yours isn't listed, Stripe can't pay you
                out yet.
              </p>
              <div className="ce-payout-actions">
                <button type="button" className="ce-payout-btn" onClick={() => go("start")} disabled={!!busy}>
                  {busy === "start" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
                  Set up payouts with Stripe
                </button>
              </div>
            </div>
          )}

          {!keyMissing && account.status !== "not_started" && (
            <>
              <dl className="ce-payout-summary">
                <div>
                  <dt>Charges</dt>
                  <dd>{account.charges_enabled ? "Enabled by Stripe" : "Not enabled yet"}</dd>
                </div>
                <div>
                  <dt>Payouts</dt>
                  <dd>{account.payouts_enabled ? "Enabled by Stripe" : "Not enabled yet"}</dd>
                </div>
                <div>
                  <dt>Details submitted</dt>
                  <dd>{account.details_submitted ? "Yes" : "Not yet"}</dd>
                </div>
                <div>
                  <dt>Country</dt>
                  <dd>{account.country || "—"}</dd>
                </div>
              </dl>

              {account.disabled_reason && (
                <p className="ce-payout-note" role="alert">
                  <AlertCircle size={13} aria-hidden="true" /> Stripe has limited this account:{" "}
                  {account.disabled_reason.replace(/_/g, " ")}. Finish the steps in Stripe to restore payouts.
                </p>
              )}

              {account.requirements_due?.length > 0 && (
                <div className="ce-payout-note">
                  <p style={{ margin: 0 }}>Stripe still needs:</p>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                    {account.requirements_due.slice(0, 8).map((item) => (
                      <li key={item}>{item.replace(/[._]/g, " ")}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="ce-payout-actions">
                {account.status !== "active" && (
                  <button type="button" className="ce-payout-btn" onClick={() => go("start")} disabled={!!busy}>
                    {busy === "start" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
                    Continue verification
                  </button>
                )}
                {account.dashboard_available && (
                  <button type="button" className="ce-payout-btn is-ghost" onClick={() => go("dashboard")} disabled={!!busy}>
                    <ExternalLink size={14} aria-hidden="true" /> Open Stripe dashboard
                  </button>
                )}
                <button type="button" className="ce-payout-btn is-ghost" onClick={() => load("refresh")} disabled={!!busy}>
                  {busy === "refresh" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
                  Check status
                </button>
              </div>
            </>
          )}

          {error && <p className="ce-payout-error" role="alert">{error}</p>}

          {!keyMissing && (
            <p className="ce-payout-fine">
              {platform.key_mode === "test"
                ? "Stripe is connected in test mode, so tips move no real money until the owner switches to live keys."
                : platform.live_enabled
                  ? "Live tips are on."
                  : "Live tips are switched off until the owner enables them."}
              {platform.fee_configured
                ? ` The platform keeps ${(Number(platform.fee_bps || 0) / 100).toFixed(2)}% of each tip; Stripe's processing fee comes out of that platform fee, not out of your share.`
                : " The platform fee hasn't been configured yet, so tips are paused."}
              {" "}A {money(1000, platform.currency)} tip would pay you{" "}
              {money(1000 - Math.round((1000 * Number(platform.fee_bps || 0)) / 10000), platform.currency)}.
            </p>
          )}
        </>
      )}

      <p className="ce-payout-secure">
        <Lock size={11} aria-hidden="true" /> Your identity documents and bank details go to Stripe, never to this
        app. Baddie Reels only stores your Stripe account id and whether Stripe has enabled charges and payouts.
      </p>
    </section>
  );
}