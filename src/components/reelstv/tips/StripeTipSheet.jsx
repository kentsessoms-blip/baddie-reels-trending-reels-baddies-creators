import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Heart, Loader2, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { money } from "@/lib/tipMoney";
import "./tips.css";

const FALLBACK_PRESETS = [300, 500, 1000, 2500];

// The tip jar. Presets and limits come from the server (admin-configured), the
// amount is a choice or a custom value, and the server prices the payment — this
// only ever sends cents. No card details are collected here: Stripe's own
// payment page does that.
export default function StripeTipSheet({
  open,
  onClose,
  username,
  displayName,
  viewer,
  reelId,
  presets,
  minCents = 100,
  maxCents = 50000,
  currency = "usd",
  live = false,
}) {
  const options = presets && presets.length ? presets : FALLBACK_PRESETS;
  const [preset, setPreset] = useState(options[1] || options[0]);
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const token = useRef("");

  useEffect(() => {
    if (!open) return undefined;
    token.current = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `tip_${Date.now()}`;
    setError("");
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
  const valid = Number.isInteger(cents) && cents >= minCents && cents <= maxCents && cents >= 50;

  const send = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await base44.functions.invoke("createStripeTip", {
        username,
        amount_cents: cents,
        message: message.trim(),
        reel_id: reelId || "",
        client_token: token.current,
      });
      const url = response?.data?.url;
      if (!url) throw new Error(response?.data?.error || "Unable to start the tip");
      window.location.href = url;
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Unable to start the tip");
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="tip-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="tip-sheet" role="dialog" aria-modal="true" aria-labelledby="tip-sheet-title">
        <div className="tip-sheet-head">
          <h2 id="tip-sheet-title" className="tip-sheet-title">
            <Heart size={16} aria-hidden="true" /> Tip {displayName || `@${username}`}
          </h2>
          <button type="button" className="tip-sheet-close" onClick={onClose} aria-label="Close tip form">
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p className="tip-sheet-lead">
          A one-time tip paid straight to @{username} through Stripe. Card details are entered on Stripe's payment
          page and are never seen or stored by Baddie Reels.
        </p>

        <p className="tip-label" id="tip-amount-label">Amount</p>
        <div className="tip-presets" role="group" aria-labelledby="tip-amount-label">
          {options.map((value) => {
            const on = !custom && preset === value;
            return (
              <button
                key={value}
                type="button"
                className={`tip-preset${on ? " is-on" : ""}`}
                aria-pressed={on}
                onClick={() => {
                  setPreset(value);
                  setCustom("");
                  setError("");
                }}
              >
                {money(value, currency)}
              </button>
            );
          })}
        </div>

        <label className="tip-label" htmlFor="tip-custom" style={{ marginTop: 14 }}>Or another amount</label>
        <div className="tip-custom">
          <span aria-hidden="true">{money(0, currency).replace(/[\d.,\s]/g, "")}</span>
          <input
            id="tip-custom"
            type="number"
            inputMode="decimal"
            min={minCents / 100}
            max={maxCents / 100}
            step="1"
            placeholder="Custom"
            value={custom}
            onChange={(event) => {
              setCustom(event.target.value);
              setError("");
            }}
          />
        </div>
        <p className="tip-hint">
          Between {money(minCents, currency)} and {money(maxCents, currency)}.
        </p>

        <label className="tip-label" htmlFor="tip-note" style={{ marginTop: 16 }}>Add a note (optional)</label>
        <textarea
          id="tip-note"
          className="tip-message"
          rows={3}
          maxLength={200}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Say something nice"
        />

        {error && <p className="tip-error" role="alert">{error}</p>}

        <button type="button" className="tip-send" onClick={send} disabled={!valid || busy}>
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Heart size={16} aria-hidden="true" />}
          {busy ? "Opening Stripe" : valid ? `Send ${money(cents, currency)}` : "Choose an amount"}
        </button>

        {live ? (
          <span className="tip-mode">Live payments</span>
        ) : (
          <span className="tip-mode">Test mode — no real money moves</span>
        )}

        <p className="tip-fine">
          Tips support this creator directly. They are not charitable donations, are not tax-deductible, and do not
          buy goods, services or a verified badge. {viewer ? "This tip is linked to your account." : "No account is needed."}
        </p>
      </div>
    </div>,
    document.body,
  );
}