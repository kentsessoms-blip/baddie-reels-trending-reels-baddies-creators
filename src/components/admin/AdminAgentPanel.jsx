import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, Sparkles } from "lucide-react";
import useAdminAgent from "./useAdminAgent";
import AdminAgentMessage from "./AdminAgentMessage";

const SUGGESTIONS = [
  "What does claimCard do?",
  "Show my unclaimed paid cards",
  "How many taps this week?",
  "Prepare a QR sheet for my last 10 cards",
];

const GREETING =
  "I know every console section and backend function, and I can read cards, change them, prepare print batches and pull live traffic. Anything that changes a record waits for your yes first.";

export default function AdminAgentPanel() {
  const { messages, starting, busy, error, send } = useAdminAgent();
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, busy]);

  const submit = (text) => { if (send(text)) setInput(""); };

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="flex items-center gap-2 border-b border-white/5 px-4 py-3">
        <Sparkles className="h-4 w-4 text-fuchsia-400" />
        <h2 className="text-sm font-semibold">Console agent</h2>
        <span className="ml-auto text-[10px] uppercase tracking-wider text-white/30">Explains and operates</span>
      </div>

      <div className="max-h-96 space-y-4 overflow-y-auto px-4 py-3">
        <AdminAgentMessage message={{ role: "assistant", content: GREETING }} />
        {messages.map((message, i) => <AdminAgentMessage key={i} message={message} />)}
        {(starting || busy) && (
          <div className="flex items-center gap-2 text-xs text-white/40">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-fuchsia-400" />
            {starting ? "Opening the agent…" : "Working…"}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length === 0 && !starting && (
        <div className="flex flex-wrap gap-2 px-4 pb-3">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => submit(s)} disabled={busy}
              className="rounded-full border border-white/10 px-3 py-1.5 text-[11px] text-white/60 hover:border-fuchsia-500/40 hover:text-white disabled:opacity-50">
              {s}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="px-4 pb-2 text-xs text-rose-400">{error}</p>}

      <form onSubmit={(e) => { e.preventDefault(); submit(input); }} className="flex items-center gap-2 border-t border-white/5 p-3">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a function, a card, or your traffic"
          className="border-white/10 bg-white/5"
        />
        <Button type="submit" disabled={busy || starting || !input.trim()} className="shrink-0 bg-fuchsia-500 text-white hover:bg-fuchsia-400">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </section>
  );
}