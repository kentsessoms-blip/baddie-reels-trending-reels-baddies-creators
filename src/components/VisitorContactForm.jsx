import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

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
    ? "border-white/12 bg-white/[0.05] placeholder:text-white/35 focus:border-fuchsia-400/60"
    : "border-black/10 bg-white/80 placeholder:text-neutral-400 focus:border-fuchsia-400/60";
  const labelClass = dark ? "text-white/70" : "text-neutral-600";

  return (
    <section className={`rounded-2xl border p-5 ${dark ? "border-white/10 bg-white/[0.04]" : "border-black/[0.07] bg-white shadow-sm"}`}>
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${theme}1f` }}>
          <Send className="h-4 w-4" style={{ color: theme }} />
        </span>
        <div>
          <h2 className="text-base font-bold leading-tight">Let&apos;s connect</h2>
          <p className={`mt-0.5 text-xs ${dark ? "text-white/45" : "text-neutral-500"}`}>Leave your details and {profile.display_name} can follow up.</p>
        </div>
      </div>

      {state === "sent" ? (
        <div className="mt-5 flex flex-col items-center gap-2 rounded-xl border border-transparent py-6 text-center" style={{ background: `${theme}12` }}>
          <CheckCircle2 className="h-8 w-8" style={{ color: theme }} />
          <p className="text-sm font-semibold" style={{ color: theme }}>Thanks — your details were sent.</p>
          <button onClick={() => setState("idle")} className={`mt-1 text-xs ${dark ? "text-white/50" : "text-neutral-500"} hover:underline focus:outline-none focus-visible:underline`}>Send another</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-3">
          <div>
            <label htmlFor="vc-name" className={`mb-1.5 block text-xs font-medium ${labelClass}`}>Name</label>
            <input id="vc-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": `${theme}55` }} />
          </div>
          <div>
            <label htmlFor="vc-email" className={`mb-1.5 block text-xs font-medium ${labelClass}`}>Email</label>
            <input id="vc-email" required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": `${theme}55` }} />
          </div>
          <div>
            <label htmlFor="vc-phone" className={`mb-1.5 block text-xs font-medium ${labelClass}`}>Phone <span className={`${dark ? "text-white/30" : "text-neutral-400"} font-normal`}>(optional)</span></label>
            <input id="vc-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": `${theme}55` }} />
          </div>
          <div>
            <label htmlFor="vc-msg" className={`mb-1.5 block text-xs font-medium ${labelClass}`}>Message <span className={`${dark ? "text-white/30" : "text-neutral-400"} font-normal`}>(optional)</span></label>
            <textarea id="vc-msg" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Say hello…" rows={3} className={`w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": `${theme}55` }} />
          </div>
          <button disabled={state === "saving"} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white transition hover:brightness-110 active:scale-[0.99] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent" style={{ background: theme }}>
            {state === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {state === "saving" ? "Sending…" : "Send contact details"}
          </button>
          {state === "error" && (
            <p className="flex items-center gap-1.5 text-sm text-red-400"><AlertCircle className="h-4 w-4" /> We couldn&apos;t save your details. Please try again.</p>
          )}
        </form>
      )}
    </section>
  );
}