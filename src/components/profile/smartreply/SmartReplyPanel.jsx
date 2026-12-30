import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ChevronDown, Copy, Loader2, RefreshCw, Sparkles } from "lucide-react";

const draftField = "mt-2 min-h-[92px] w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-white";

// Owner-only. Reads the messages visitors left on this profile and has the AI
// draft a reply the creator reviews, edits and sends themselves. Nothing is
// sent from here.
export default function SmartReplyPanel({ profile }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError("");
    base44.functions
      .invoke("manageTapContacts", { action: "list", profile_id: profile.id })
      .then((response) => {
        const rows = (response.data?.contacts || [])
          .filter((contact) => contact.message && contact.message.trim())
          .slice(0, 6);
        if (active) setMessages(rows);
      })
      .catch(() => {
        if (active) setError("Your visitor messages couldn't load.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, profile.id]);

  async function draft(contact) {
    setBusyId(contact.id);
    setError("");
    setNotice("");
    try {
      const response = await base44.functions.invoke("draftSmartReply", {
        profile_id: profile.id,
        contact_id: contact.id,
      });
      if (response.data?.error) throw new Error(response.data.error);
      setDrafts((current) => ({ ...current, [contact.id]: response.data.draft }));
    } catch (e) {
      setError(e.response?.data?.error || e.message || "A draft couldn't be written. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function copy(contactId) {
    try {
      await navigator.clipboard.writeText(drafts[contactId] || "");
      setNotice("Draft copied. Nothing was sent.");
    } catch (e) {
      setNotice("Select the text and copy it yourself.");
    }
  }

  return (
    <section className="rounded-2xl border border-white/12 bg-white/[0.03] p-4">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 text-left"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>
          <span className="flex items-center gap-2 text-sm font-bold text-white">
            <Sparkles className="h-4 w-4 text-fuchsia-300" /> Smart reply
          </span>
          <span className="mt-0.5 block text-[11px] text-white/50">
            AI drafts a reply to visitor messages. You edit it and send it yourself.
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-white/50 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {loading && (
            <p className="flex items-center gap-2 text-sm text-white/50" role="status">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading messages…
            </p>
          )}
          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
          {notice && <p role="status" className="text-xs text-emerald-300">{notice}</p>}

          {!loading && !messages.length && !error && (
            <p className="text-sm text-white/55">No visitor messages with text yet. Messages sent through your contact form show up here.</p>
          )}

          {messages.map((contact) => (
            <article key={contact.id} className="rounded-xl border border-white/10 bg-black/25 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-white">{contact.name}</p>
                <p className="text-[10px] text-white/40">
                  {contact.created_date ? new Date(contact.created_date).toLocaleDateString() : ""}
                </p>
              </div>
              <p className="mt-1 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-white/70">{contact.message}</p>

              {drafts[contact.id] ? (
                <div>
                  <label className="mt-2 block text-[10px] uppercase tracking-widest text-white/40">
                    Draft, edit before sending
                  </label>
                  <textarea
                    className={draftField}
                    rows={4}
                    value={drafts[contact.id]}
                    onChange={(e) => setDrafts((current) => ({ ...current, [contact.id]: e.target.value }))}
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button type="button" size="sm" onClick={() => copy(contact.id)}>
                      <Copy className="h-3.5 w-3.5" /> Copy draft
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="bg-transparent" disabled={busyId === contact.id} onClick={() => draft(contact)}>
                      {busyId === contact.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Rewrite
                    </Button>
                  </div>
                </div>
              ) : (
                <Button type="button" variant="outline" size="sm" className="mt-2 bg-transparent" disabled={busyId === contact.id} onClick={() => draft(contact)}>
                  {busyId === contact.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {busyId === contact.id ? "Drafting…" : "Draft a reply"}
                </Button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}