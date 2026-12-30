import React, { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Sparkles, Send } from "lucide-react";

// Admin assistant: answers where things live and what they do, grounded in the
// shared admin guide. It has no access to records, so it points to the section
// that shows a live number instead of guessing one.
const SUGGESTIONS = [
  "Where do I print a batch of cards?",
  "How does a paid card get activated?",
  "How do I grant a verification badge?",
  "Which section shows my busiest cards?",
];

const GREETING = "I know every section and function in this console. Ask me where something lives or what it does.";

export default function AdminAssistantPanel() {
  const [messages, setMessages] = useState([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const send = async (question) => {
    const text = String(question || "").trim();
    if (!text || busy) return;
    setError("");
    setInput("");
    const history = messages.filter((m) => m.content !== GREETING).slice(-8);
    setMessages((prev) => [...prev, { role: "admin", content: text }]);
    setBusy(true);
    try {
      const { data } = await base44.functions.invoke("adminAssistant", { question: text, history });
      setMessages((prev) => [...prev, { role: "assistant", content: data?.answer || "I couldn't answer that one." }]);
    } catch (e) {
      setError(e.response?.data?.error || "The assistant is unavailable right now.");
    } finally {
      setBusy(false);
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ block: "nearest" }));
    }
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden">
      <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
        <Sparkles className="h-4 w-4 text-fuchsia-400" />
        <h2 className="text-sm font-semibold">Admin assistant</h2>
        <span className="ml-auto text-[10px] uppercase tracking-wider text-white/30">Knows every section</span>
      </div>

      <div className="max-h-80 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((message, i) => (
          <div key={i} className={`text-sm ${message.role === "admin" ? "text-right" : ""}`}>
            <p
              className={`inline-block whitespace-pre-wrap rounded-xl px-3 py-2 text-left ${
                message.role === "admin"
                  ? "bg-fuchsia-500/20 text-fuchsia-50"
                  : "bg-white/5 text-white/75"
              }`}
            >
              {message.content}
            </p>
          </div>
        ))}
        {busy && (
          <div className="flex items-center gap-2 text-xs text-white/40">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-fuchsia-400" /> Thinking…
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length === 1 && (
        <div className="flex flex-wrap gap-2 px-4 pb-3">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)} disabled={busy}
              className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-white/60 hover:border-fuchsia-500/40 hover:text-white disabled:opacity-50">
              {s}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="px-4 pb-2 text-xs text-rose-400">{error}</p>}

      <form
        onSubmit={(e) => { e.preventDefault(); send(input); }}
        className="flex items-center gap-2 border-t border-white/5 p-3"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about any admin section or function"
          className="bg-white/5 border-white/10"
        />
        <Button type="submit" disabled={busy || !input.trim()} className="bg-fuchsia-500 hover:bg-fuchsia-400 text-white shrink-0">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </section>
  );
}