import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Send, Wand2, ArrowLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import DesignerMessage from "@/components/designer/DesignerMessage";

const STARTERS = [
  "Review my page and make it more cohesive",
  "Give me a luxury look",
  "Make it bold and neon",
  "How should I organize my links?",
];

export default function PageDesigner() {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    base44.agents.createConversation({ agent_name: "page_designer", metadata: { name: "Page design" } }).then(setConversation);
  }, []);

  useEffect(() => {
    if (!conversation?.id) return;
    return base44.agents.subscribeToConversation(conversation.id, (data) => setMessages(data.messages || []));
  }, [conversation?.id]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || !conversation || sending) return;
    setInput("");
    setSending(true);
    await base44.agents.addMessage(conversation, { role: "user", content });
    setSending(false);
  };

  return (
    <div className="min-h-screen bg-[#0b0b12] text-white flex flex-col">
      <header className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
        <Link to="/dashboard" className="text-white/60 hover:text-white"><ArrowLeft className="w-5 h-5" /></Link>
        <Wand2 className="w-5 h-5 text-pink-400" />
        <h1 className="font-bold">Page Designer</h1>
      </header>
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5 space-y-3">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <p className="text-white/70 text-sm mb-4">Tell me your vibe and I'll design a cohesive page and organize your links.</p>
            <div className="flex flex-wrap justify-center gap-2">
              {STARTERS.map((s) => (
                <button key={s} type="button" disabled={!conversation} onClick={() => send(s)} className="rounded-full border border-pink-500/40 px-3 py-1.5 text-xs text-pink-200 hover:bg-pink-500/10 disabled:opacity-50">{s}</button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => <DesignerMessage key={i} message={m} />)}
        {sending && <Loader2 className="w-4 h-4 animate-spin text-white/50" />}
        <div ref={endRef} />
      </main>
      <form onSubmit={(e) => { e.preventDefault(); send(); }} className="sticky bottom-0 w-full max-w-2xl mx-auto flex gap-2 p-4 bg-[#0b0b12]">
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Describe your style…" className="flex-1 rounded-full bg-white/10 px-4 py-2.5 text-sm outline-none placeholder:text-white/40" />
        <Button type="submit" disabled={!conversation || sending || !input.trim()} className="rounded-full bg-pink-500 text-black hover:bg-pink-400"><Send className="w-4 h-4" /></Button>
      </form>
    </div>
  );
}