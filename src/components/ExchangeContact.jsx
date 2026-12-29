import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { downloadVCard } from "@/lib/vcard";
import { UserPlus, Download, Send, X } from "lucide-react";

// Exchange Contact: visitors either save the owner's contact (.vcf)
// or send their own info as a ContactLead the owner sees in the dashboard.
export default function ExchangeContact({ profile, links, dark, theme }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("choose"); // choose | send
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [state, setState] = useState("idle");

  const saveContact = () => {
    downloadVCard(profile, links);
    setOpen(false);
  };

  const sendInfo = async (e) => {
    e.preventDefault();
    setState("saving");
    try {
      await base44.entities.ContactLead.create({
        profile_id: profile.id,
        owner_id: profile.created_by_id,
        ...form,
      });
      setForm({ name: "", email: "", phone: "", message: "" });
      setState("sent");
      setTimeout(() => { setOpen(false); setState("idle"); setMode("choose"); }, 1600);
    } catch {
      setState("error");
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-2xl px-4 py-4 text-base font-bold text-white shadow-lg transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400"
        style={{ background: `linear-gradient(135deg, ${theme}, ${theme}cc)`, boxShadow: `0 8px 24px ${theme}55` }}
      >
        <span className="flex items-center justify-center gap-2">
          <UserPlus className="h-5 w-5" /> Exchange Contact
        </span>
      </button>
    );
  }

  const fieldClass = dark
    ? "border-white/15 bg-white/10 placeholder:text-white/40"
    : "border-black/10 bg-white/75 placeholder:text-neutral-400";

  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: `${theme}55`, background: dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.6)" }}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold flex items-center gap-2"><UserPlus className="h-5 w-5" style={{ color: theme }} /> Exchange Contact</h2>
        <button onClick={() => { setOpen(false); setMode("choose"); }} className={`rounded-full p-1.5 ${dark ? "hover:bg-white/10" : "hover:bg-black/5"}`}><X className="h-4 w-4" /></button>
      </div>

      {mode === "choose" && (
        <div className="mt-4 grid gap-3">
          <button onClick={saveContact} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition hover:brightness-105" style={{ background: theme, color: "#fff" }}>
            <Download className="h-5 w-5" />
            <span><span className="block font-bold">Save contact</span><span className="block text-xs opacity-80">Add {profile.display_name} to your phone</span></span>
          </button>
          <button onClick={() => setMode("send")} className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-left border transition hover:brightness-105 ${dark ? "border-white/15 bg-white/5" : "border-black/10 bg-white/50"}`}>
            <Send className="h-5 w-5" style={{ color: theme }} />
            <span><span className="block font-bold">Send my info</span><span className={`block text-xs ${dark ? "opacity-70" : "opacity-60"}`}>Share your contact details with {profile.display_name}</span></span>
          </button>
        </div>
      )}

      {mode === "send" && (
        <form onSubmit={sendInfo} className="mt-4 space-y-3">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone (optional)" className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
          <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Message (optional)" rows={2} className={`w-full resize-none rounded-xl border px-3 py-2.5 text-sm outline-none focus:ring-2 ${fieldClass}`} style={{ "--tw-ring-color": theme }} />
          {state === "sent" ? <p className="text-sm font-medium" style={{ color: theme }}>Sent — thanks!</p> : (
            <button type="submit" disabled={state === "saving"} className="w-full rounded-xl px-4 py-3 text-sm font-bold text-white disabled:opacity-60" style={{ background: theme }}>
              {state === "saving" ? "Sending…" : "Send my contact info"}
            </button>
          )}
          {state === "error" && <p className="text-sm text-red-400">Couldn't send. Please try again.</p>}
          <button type="button" onClick={() => setMode("choose")} className={`w-full text-xs ${dark ? "text-white/50" : "text-neutral-500"}`}>← back</button>
        </form>
      )}
    </div>
  );
}