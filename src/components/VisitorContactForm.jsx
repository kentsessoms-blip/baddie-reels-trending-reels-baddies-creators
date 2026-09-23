import React, { useState } from "react";
import { base44 } from "@/api/base44Client";

export default function VisitorContactForm({ profile, dark, theme }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [state, setState] = useState("idle");

  const submit = async (event) => {
    event.preventDefault();
    setState("saving");
    try {
      await base44.entities.ContactLead.create({
        profile_id: profile.id,
        owner_id: profile.created_by_id,
        ...form,
      });
      setForm({ name: "", email: "", phone: "", message: "" });
      setState("sent");
    } catch {
      setState("error");
    }
  };

  const fieldClass = dark
    ? "border-white/15 bg-white/10 placeholder:text-white/40"
    : "border-black/10 bg-white/75 placeholder:text-neutral-400";

  return (
    <section className={`mt-10 rounded-2xl border p-5 ${dark ? "border-white/10 bg-white/5" : "border-black/10 bg-white/50"}`}>
      <h2 className="text-lg font-bold">Let&apos;s connect</h2>
      <p className={`mt-1 text-sm ${dark ? "text-white/65" : "text-neutral-600"}`}>Leave your details and {profile.display_name} can follow up.</p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
        <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number (optional)" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
        <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Message (optional)" rows={3} className={`w-full resize-none rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
        {state === "sent" ? <p className="text-sm font-medium" style={{ color: theme }}>Thanks — your details were sent.</p> : <button disabled={state === "saving"} type="submit" className="w-full rounded-xl px-4 py-3 text-sm font-bold text-white disabled:opacity-60" style={{ background: theme }}>{state === "saving" ? "Sending…" : "Send contact details"}</button>}
        {state === "error" && <p className="text-sm text-red-400">We couldn&apos;t save your details. Please try again.</p>}
      </form>
    </section>
  );
}