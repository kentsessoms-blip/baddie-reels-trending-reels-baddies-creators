import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";

export default function JasmineAccessGate({ children }) {
  const [status, setStatus] = useState("loading");
  useEffect(() => {
    base44.functions.invoke("getPremiumEntitlement", {}).then(({ data }) => setStatus(data?.premium ? "allowed" : "upgrade")).catch(() => setStatus("login"));
  }, []);
  if (status === "loading") return <p className="py-16 text-center text-bl-ivory/60">Checking Jasmine access…</p>;
  if (status === "allowed") return children;
  return <section className="mx-auto max-w-md py-16 text-center"><h2 className="font-display text-3xl font-bold">Jasmine is a Premium feature.</h2><p className="mt-3 text-bl-ivory/70">Upgrade to get your personal nightlife and lifestyle concierge.</p><Link to={status === "login" ? "/login?returnTo=/jasmine" : "/pricing"} className="mt-6 inline-flex rounded-full bg-bl-pink px-5 py-3 font-bold text-bl-ink">{status === "login" ? "Log in" : "View Premium"}</Link></section>;
}