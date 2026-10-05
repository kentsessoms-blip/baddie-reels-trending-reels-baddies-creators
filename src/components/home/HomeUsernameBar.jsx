import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Check, X } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";

// Reserved handles — mirrors the server-side checkUsername reserved set so
// anonymous visitors get honest client-side validation before signup.
const RESERVED = new Set([
  "login", "register", "dashboard", "order", "admin", "t", "u", "api", "functions",
  "forgotpassword", "resetpassword", "settings", "account", "help", "support", "about",
  "terms", "privacy", "search", "pricing", "cards", "analytics", "billing", "blog",
  "contact", "oauthconsent", "home", "www", "baddie", "baddietap", "europe", "jasmine",
  "shorts", "admin", "tap", "florida", "vegas", "newyork", "california", "texas", "africa", "asia"
]);

function normalize(v) {
  return String(v || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
}

// Non-reserving username chooser. For authenticated visitors, checks real
// availability via the existing checkUsername function. For anonymous visitors,
// validates format only — final availability is confirmed during onboarding.
export default function HomeUsernameBar() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [raw, setRaw] = useState("");
  const [status, setStatus] = useState(null); // null | 'checking' | 'available' | 'taken' | 'reserved' | 'invalid'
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

  const canSubmit = username.length >= 2 && username.length <= 30 && !RESERVED.has(username) && status !== "taken" && status !== "reserved" && status !== "invalid" && status !== "checking";

  const submit = () => {
    if (!username) return;
    sessionStorage.setItem("baddielink_username", username);
    navigate(isAuthenticated ? "/onboarding" : "/register");
  };

  return (
    <div className="cine-username-wrap">
      <div className="cine-username-bar">
        <span className="cine-username-prefix">baddielink.me/</span>
        <input
          className="cine-username-input"
          type="text"
          placeholder="yourname"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && canSubmit && submit()}
          aria-label="Choose your BaddieLink username"
          maxLength={30}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <button className="cine-username-cta" onClick={submit} disabled={!canSubmit} aria-label="Start free with this username">
          {status === "checking" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          Start Free
        </button>
      </div>
      <p className={`cine-username-hint ${status === "available" ? "ok" : status && status !== "checking" ? "bad" : ""}`}>
        {status === "available" && <><Check className="inline h-3 w-3 mr-1" />{message}</>}
        {status === "checking" && "Checking…"}
        {(status === "taken" || status === "reserved" || status === "invalid") && <><X className="inline h-3 w-3 mr-1" />{message}</>}
        {!status && !isAuthenticated && username.length >= 2 && "Availability confirmed at signup."}
        {!status && !username && "Choose your username. No credit card needed."}
      </p>
    </div>
  );
}