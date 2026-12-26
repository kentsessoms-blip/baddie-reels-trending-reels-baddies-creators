import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

export default function BillingThankYou() {
  return <main className="min-h-screen grid place-items-center bg-[#0b0b12] px-5 text-white">
    <section className="max-w-md rounded-2xl border border-fuchsia-500/25 bg-white/5 p-7 text-center">
      <CheckCircle2 className="mx-auto h-10 w-10 text-fuchsia-400" />
      <h1 className="mt-4 text-2xl font-bold">Confirming your membership</h1>
      <p className="mt-3 text-sm leading-relaxed text-white/65">Your payment is being confirmed. Your paid membership unlocks automatically as soon as Base44 Payments approves your order.</p>
      <Link to="/dashboard?tab=pro" className="mt-6 inline-flex rounded-full bg-fuchsia-500 px-5 py-3 text-sm font-semibold text-black">Return to Billing</Link>
    </section>
  </main>;
}