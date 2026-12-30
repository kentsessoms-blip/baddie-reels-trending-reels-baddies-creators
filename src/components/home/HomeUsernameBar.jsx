import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Check, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { trackEvent } from "@/lib/track";

// Reserved handles — mirrors the server-side checkUsername reserved set so
// anonymous visitors get honest client-side validation before signup.
const RESERVED = new Set([
  "login", "register", "dashboard", "order", "admin", "t", "u", "api", "functions",
  "forgotpassword", "resetpassword", "settings", "account", "help", "support", "about",
  "terms", "privacy", "search", "pricing", "cards", "analytics", "billing", "blog",
  "contact", "oauthconsent", "home", "www", "baddie", "baddietap", "europe", "jasmine",
  "shorts", "vibes", "tap", "florida", "vegas", "newyork", "california", "texas", "africa", "asia"
]);

const normalize = (v) => String(v || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");

// Non-reserving username chooser. Signed-in visitors get a real availability
// check; anonymous visitors get format checks only and availability is
// confirmed during signup. Nothing is reserved or created from here.
export default function HomeUsernameBar() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [raw, setRaw] = useState("");
  const [status, setStatus] = useState(null); // null | checking | available | taken | reserved | invalid
  const [message, setMessage] = useState("");
  const username = normalize(raw);

  const validate = useCallback((u) => {
    if (u.length < 2) return { status: "invalid", message: "At least 2 characters." };
    if (u.length > 30) return { status: "invalid", message: "Keep it under 30 characters." };
    if (RESERVED.has(u)) return { status: "reserved", message: "That username is reserved." };
    return null;
  }, []);

  useEffect(() => {
    if (!username) { setStatus(null); setMessage(""); return; }
    const local = validate(username);
    if (local) { setStatus(local.status); setMessage(local.message); return; }
    if (!isAuthenticated) { setStatus(null); setMessage(""); return; }
    setStatus("checking");
    const timer = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke("checkUsername", { username });
        const data = res.data || res;
        setStatus(data.status);
        setMessage(data.status === "available" ? "Available!" : data.message || "That username is taken.");
      } catch {
        setStatus(null); setMessage("");
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [username, isAuthenticated, validate]);

  const blocked = ["taken", "reserved", "invalid", "checking"].includes(status);
  const bad = ["taken", "reserved", "invalid"].includes(status);

  const submit = (e) => {
    e.preventDefault();
    if (blocked) return;
    if (username) sessionStorage.setItem("baddielink_username", username);
    trackEvent("registration_started", { source: "username_bar" });
    navigate(isAuthenticated ? "/onboarding" : "/register");
  };

  return (
    <form className="bl-claim" onSubmit={submit} noValidate>
      <div className="bl-claim-form">
        <label className="bl-claim-field" htmlFor="bl-claim-input">
          <span className="bl-claim-prefix" aria-hidden="true">baddielink.me/</span>
          <input id="bl-claim-input" className="bl-claim-input" type="text" placeholder="yourname" value={raw}
            onChange={(e) => setRaw(e.target.value)} aria-label="Choose your BaddieLink username" aria-describedby="bl-claim-hint"
            maxLength={30} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" />
        </label>
        <button type="submit" className="bl-claim-btn" disabled={blocked}>
          {status === "checking" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          Start Free <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <p id="bl-claim-hint" className={`bl-claim-hint ${status === "available" ? "ok" : bad ? "bad" : ""}`} aria-live="polite">
        {status === "available" && <><Check className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{message}</>}
        {status === "checking" && "Checking…"}
        {bad && <><X className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />{message}</>}
        {!status && username.length >= 2 && !isAuthenticated && "Looks good. Availability is confirmed when you sign up."}
        {!status && !username && "Pick your username. Free forever, no card needed."}
      </p>
    </form>
  );
}