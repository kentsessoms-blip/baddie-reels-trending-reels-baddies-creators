import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Heart, Loader2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

const PRESETS = [300, 500, 1000, 2500];
const MIN_CENTS = 100;
const MAX_CENTS = 50000;

function money(cents) {
  const value = Number(cents) / 100;
  return `$${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

// The tip jar on a creator page. The amount is a choice between presets or a
// custom value; the server prices the checkout, so this only sends cents.
export default function CreatorTipSheet({ open, onClose, username, displayName, signedIn }) {
  const [preset, setPreset] = useState(PRESETS[1]);
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const customCents = custom ? Math.round(Number(custom) * 100) : null;
  const cents = customCents ?? preset;
  const valid = Number.isInteger(cents) && cents >= MIN_CENTS && cents <= MAX_CENTS;

  const send = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await base44.functions.invoke("createTipCheckout", {
        username,
        amount_cents: cents,
        message: message.trim(),
      });
      const redirectUrl = response?.data?.redirectUrl;
      if (!redirectUrl) throw new Error(response?.data?.error || "Unable to start the tip");
      window.location.href = redirectUrl;
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Unable to start the tip");
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="rtv-tip-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="rtv-tip-sheet" role="dialog" aria-modal="true" aria-labelledby="rtv-tip-title">
        <button type="button" className="rtv-tip-close" onClick={onClose} aria-label="Close tip form">
          <X size={16} aria-hidden="true" />
        </button>

        <h2 id="rtv-tip-title" className="rtv-tip-title">
          <Heart size={16} aria-hidden="true" /> Tip {displayName || `@${username}`}
        </h2>
        <p className="rtv-tip-lead">
          Send a one-time tip to @{username}. Payment is completed on the secure Base44 Payments page.
        </p>

        <p className="rtv-tip-label" id="rtv-tip-amount-label">Amount</p>
        <div className="rtv-tip-presets" role="group" aria-labelledby="rtv-tip-amount-label">
          {PRESETS.map((value) => {
            const on = !custom && preset === value;
            return (
              <button
                key={value}
                type="button"
                className={`rtv-tip-preset${on ? " is-on" : ""}`}
                aria-pressed={on}
                onClick={() => {
                  setPreset(value);
                  setCustom("");
                  setError("");
                }}
              >
                {money(value)}
              </button>
            );
          })}
        </div>

        <label className="rtv-tip-label" htmlFor="rtv-tip-custom">Or another amount</label>
        <div className="rtv-tip-custom">
          <span aria-hidden="true">$</span>
          <input
            id="rtv-tip-custom"
            type="number"
            inputMode="decimal"
            min="1"
            max="500"
            step="1"
            placeholder="Custom"
            value={custom}
            onChange={(event) => {
              setCustom(event.target.value);
              setError("");
            }}
          />
        </div>
        <p className="rtv-tip-hint">Between $1 and $500.</p>

        <label className="rtv-tip-label" htmlFor="rtv-tip-message">Add a note (optional)</label>
        <textarea
          id="rtv-tip-message"
          className="rtv-tip-message"
          rows={3}
          maxLength={200}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Say something nice"
        />

        {error && <p className="rtv-tip-error" role="alert">{error}</p>}

        <button type="button" className="rtv-tip-send" onClick={send} disabled={!valid || busy}>
          {busy ? (
            <Loader2 size={15} className="animate-spin" aria-hidden="true" />
          ) : (
            <Heart size={15} aria-hidden="true" />
          )}
          {busy ? "Opening payment" : valid ? `Send ${money(cents)} tip` : "Choose an amount"}
        </button>

        <p className="rtv-tip-fine">
          {signedIn
            ? "Your tip is recorded on your account and the creator sees your name."
            : "No account needed. The payment page collects your details."}
        </p>
      </div>
    </div>,
    document.body,
  );
}