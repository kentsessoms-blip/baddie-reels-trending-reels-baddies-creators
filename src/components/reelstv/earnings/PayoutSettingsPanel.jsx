import React, { useEffect, useState } from "react";
import { Banknote, Loader2, Lock, Pencil, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { money } from "@/components/reelstv/earnings/format";

const METHODS = [
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "paypal", label: "PayPal" },
];
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "NGN", "ZAR", "GHS", "KES"];

const STATUS = {
  submitted: { label: "Submitted for review", tone: "is-review" },
  verified: { label: "Verified", tone: "is-ok" },
  needs_update: { label: "Needs updating", tone: "is-warn" },
};

const BLANK = {
  method: "bank_transfer",
  account_holder_name: "",
  country: "",
  currency: "USD",
  bank_name: "",
  account_number: "",
  routing_number: "",
  paypal_email: "",
};

function toForm(record) {
  return {
    ...BLANK,
    method: record.method || BLANK.method,
    account_holder_name: record.account_holder_name || "",
    country: record.country || "",
    currency: record.currency || "USD",
    bank_name: record.bank_name || "",
    account_number: record.account_number || "",
    routing_number: record.routing_number || "",
    paypal_email: record.paypal_email || "",
  };
}

function maskAccount(value) {
  const digits = String(value || "").replace(/\s+/g, "");
  if (!digits) return "—";
  return digits.length > 4 ? `•••• ${digits.slice(-4)}` : `•••• ${digits}`;
}

// Where a creator tells the team how to pay them. Only the creator and the team
// can read these records; they are never shown on a public page.
export default function PayoutSettingsPanel({ tips }) {
  const { user } = useAuth();
  const [record, setRecord] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    base44.entities.CreatorPayoutAccount.filter({ user_id: user.id }, "-created_date", 1)
      .then((page) => {
        if (!active) return;
        const existing = (page.items || [])[0] || null;
        setRecord(existing);
        if (existing) setForm(toForm(existing));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const field = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    const holder = form.account_holder_name.trim();
    const isBank = form.method === "bank_transfer";
    const account = form.account_number.trim();
    const paypal = form.paypal_email.trim();

    if (!holder) {
      setError("Add the name on the account.");
      return;
    }
    if (isBank && !account) {
      setError("Add your account number or IBAN.");
      return;
    }
    if (!isBank && !paypal) {
      setError("Add the email on your PayPal account.");
      return;
    }

    const payload = {
      user_id: user.id,
      method: form.method,
      account_holder_name: holder,
      country: form.country.trim(),
      currency: form.currency,
      // The other method's details are cleared, so a stale account number never
      // stays on the record after switching.
      bank_name: isBank ? form.bank_name.trim() : "",
      account_number: isBank ? account : "",
      routing_number: isBank ? form.routing_number.trim() : "",
      status: "submitted",
      submitted_at: new Date().toISOString(),
    };
    if (!isBank) payload.paypal_email = paypal;

    setSaving(true);
    setError("");
    try {
      const saved = record
        ? await base44.entities.CreatorPayoutAccount.update(record.id, payload)
        : await base44.entities.CreatorPayoutAccount.create(payload);
      setRecord(saved);
      setForm(toForm(saved));
      setEditing(false);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Could not save your payout details.");
    } finally {
      setSaving(false);
    }
  };

  const status = record ? STATUS[record.status] || STATUS.submitted : null;
  const earned = tips?.all_time_cents || 0;

  return (
    <section className="ce-card ce-payout" aria-labelledby="ce-payout-title">
      <div className="ce-payout-head">
        <div>
          <p className="ce-stat-label" id="ce-payout-title">
            <Banknote size={13} aria-hidden="true" /> Payout settings
          </p>
          <p className="ce-payout-lead">
            Tell the team where to send your tips. {earned > 0 ? `You've received ${money(earned)} in tips so far.` : "Tips you receive appear in this dashboard."}
          </p>
        </div>
        {status && !editing && (
          <span className={`ce-payout-status ${status.tone}`}>{status.label}</span>
        )}
      </div>

      {loading ? (
        <div className="ce-loading" role="status">
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
          Loading your payout details
        </div>
      ) : record && !editing ? (
        <>
          <dl className="ce-payout-summary">
            <div>
              <dt>Method</dt>
              <dd>{record.method === "paypal" ? "PayPal" : "Bank transfer"}</dd>
            </div>
            <div>
              <dt>Name on account</dt>
              <dd>{record.account_holder_name || "—"}</dd>
            </div>
            <div>
              <dt>{record.method === "paypal" ? "PayPal email" : "Account"}</dt>
              <dd>
                {record.method === "paypal"
                  ? record.paypal_email || "—"
                  : maskAccount(record.account_number)}
              </dd>
            </div>
            <div>
              <dt>Currency</dt>
              <dd>{record.currency || "USD"}</dd>
            </div>
          </dl>

          {record.admin_note && <p className="ce-payout-note">{record.admin_note}</p>}

          <button type="button" className="ce-payout-btn is-ghost" onClick={() => setEditing(true)}>
            <Pencil size={14} aria-hidden="true" /> Update details
          </button>
        </>
      ) : (
        <form className="ce-payout-form" onSubmit={save}>
          <div className="ce-payout-grid">
            <label className="ce-payout-field">
              <span>Payout method</span>
              <select value={form.method} onChange={field("method")}>
                {METHODS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            <label className="ce-payout-field">
              <span>Name on the account</span>
              <input
                value={form.account_holder_name}
                onChange={field("account_holder_name")}
                autoComplete="name"
                placeholder="As it appears at your bank"
                maxLength={120}
              />
            </label>

            <label className="ce-payout-field">
              <span>Country</span>
              <input value={form.country} onChange={field("country")} placeholder="United States" maxLength={80} />
            </label>

            <label className="ce-payout-field">
              <span>Currency</span>
              <select value={form.currency} onChange={field("currency")}>
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
            </label>

            {form.method === "paypal" ? (
              <label className="ce-payout-field ce-payout-wide">
                <span>PayPal email</span>
                <input
                  type="email"
                  value={form.paypal_email}
                  onChange={field("paypal_email")}
                  placeholder="you@example.com"
                  maxLength={160}
                />
              </label>
            ) : (
              <>
                <label className="ce-payout-field">
                  <span>Bank name</span>
                  <input value={form.bank_name} onChange={field("bank_name")} placeholder="Your bank" maxLength={120} />
                </label>

                <label className="ce-payout-field">
                  <span>Routing / SWIFT / sort code</span>
                  <input
                    value={form.routing_number}
                    onChange={field("routing_number")}
                    placeholder="Optional outside the US"
                    maxLength={32}
                  />
                </label>

                <label className="ce-payout-field ce-payout-wide">
                  <span>Account number / IBAN</span>
                  <input
                    value={form.account_number}
                    onChange={field("account_number")}
                    autoComplete="off"
                    placeholder="Your account number or IBAN"
                    maxLength={64}
                  />
                </label>
              </>
            )}
          </div>

          {error && <p className="ce-payout-error" role="alert">{error}</p>}

          <div className="ce-payout-actions">
            <button type="submit" className="ce-payout-btn" disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
              {saving ? "Saving" : "Save payout details"}
            </button>
            {record && (
              <button
                type="button"
                className="ce-payout-btn is-ghost"
                onClick={() => { setEditing(false); setError(""); setForm(toForm(record)); }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <p className="ce-payout-secure">
        <Lock size={11} aria-hidden="true" /> Only you and the BaddieLink team can see these details. They never
        appear on your public page, and you should never share them in a message or a chat.
      </p>
      <p className="ce-payout-fine">
        Payouts are sent by the team once your details are verified. Subscription revenue shows here once fan
        subscriptions to creators are sold.
      </p>
    </section>
  );
}