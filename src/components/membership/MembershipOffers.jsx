import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Crown, Sparkles, CreditCard, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import "./membership-offers.css";

const formatPrice = (cents) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents % 100 === 0 ? 0 : 2 }).format(cents / 100);

export function useMembershipCatalog() {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let canceled = false;
    base44.functions.invoke("getPricing", {}).then((response) => {
      if (!canceled) {
        setCatalog(response.data?.membership || null);
        setError(!response.data?.membership);
      }
    }).catch(() => { if (!canceled) setError(true); });
    return () => { canceled = true; };
  }, []);
  return { catalog, error };
}

export default function MembershipOffers({ catalog, onCheckout = undefined, busy = "", paid = false, brand = "BaddieLink", includedCardText = "Physical cards are sold separately.", compact = false }) {
  const [period, setPeriod] = useState("month");
  const { isAuthenticated, user } = useAuth();
  const signedIn = isAuthenticated || Boolean(user);
  const isBadBoy = brand === "BadBoys.bio";
  if (!catalog?.tiers?.length) return null;
  const active = catalog.checkout_enabled === true;
  return <section className={"membership-offers " + (isBadBoy ? "membership-offers--red" : "") + (compact ? " membership-offers--compact" : "")} aria-label="Membership options">
    <div className="membership-intro">
      <span className="membership-kicker">{active ? "Membership" : "Membership preview"}</span>
      <h2>Your identity. Your next level.</h2>
      <p>{active ? "Choose the membership that works for you. One profile, one account." : "Explore the next generation of memberships. Current subscriptions and their prices stay unchanged until launch."}</p>
      <div className="membership-toggle" role="group" aria-label="Billing period">
        <button type="button" aria-pressed={period === "month"} onClick={() => setPeriod("month")}>Monthly</button>
        <button type="button" aria-pressed={period === "year"} onClick={() => setPeriod("year")}>Annual</button>
      </div>
    </div>
    <div className="membership-grid">
      {catalog.tiers.map(tier => {
        const isFree = tier.key === "free", isElite = tier.key === "elite";
        const enabled = tier.available === true && active && !paid;
        const amount = period === "year" ? tier.yearly_cents : tier.monthly_cents;
        const sku = tier.skus?.[period];
        return <article className={"membership-tier membership-tier--" + tier.key} key={tier.key}>
          <div className="membership-tier-name">{isElite ? <Crown size={20} aria-hidden="true" /> : isFree ? null : <Sparkles size={20} aria-hidden="true" />}{tier.name}</div>
          <div className="membership-price">{formatPrice(amount)}<small>{isFree ? "forever" : period === "year" ? "/ year" : "/ month"}</small></div>
          {isElite && <p className="membership-status">Planned · not available to purchase</p>}
          {!isFree && !isElite && !active && <p className="membership-status">Launch pricing · checkout not enabled</p>}
          {!isFree && !isElite && active && <p className="membership-status">Renews until canceled</p>}
          <ul>{tier.features.map(feature => <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>)}</ul>
          {isFree ? <Link className="membership-action membership-action--outline" to={signedIn ? "/dashboard" : "/register"}>{signedIn ? "Open your account" : "Start free"}</Link>
            : enabled && sku && onCheckout ? <button type="button" className="membership-action" disabled={!!busy} onClick={() => onCheckout(sku)}>{busy === sku ? <Loader2 className="membership-spinner" size={16} aria-label="Starting checkout" /> : <>Choose {tier.name} <CreditCard size={16} aria-hidden="true" /></>}</button>
            : enabled && sku ? <Link className="membership-action" to={signedIn ? "/dashboard?tab=pro" : "/register"}>{signedIn ? "Upgrade in dashboard" : "Create your account"}</Link>
            : <div className="membership-action membership-action--disabled">{paid && !isElite ? "Manage existing membership" : "Coming soon"}</div>}
        </article>;
      })}
    </div>
    <div className="membership-disclosure">
      <p>{includedCardText} An annual membership does not automatically include a physical card. <Link className="membership-card-link" to="/order">Explore the existing card designer</Link>. Verification is always separate from membership.</p>
      <p>Coming later: {catalog.planned.join("; ").toLowerCase()}. No payment is taken for planned features.</p>
    </div>
  </section>;
}
