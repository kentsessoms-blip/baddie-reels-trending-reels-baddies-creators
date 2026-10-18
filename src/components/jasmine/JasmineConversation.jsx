import React, { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import JasmineQuickActions from "@/components/jasmine/JasmineQuickActions";

export default function JasmineConversation() {
  const [conversation, setConversation] = useState(null); const [messages, setMessages] = useState([]); const [input, setInput] = useState(""); const [sending, setSending] = useState(false); const endRef = useRef(null);
  useEffect(() => { base44.agents.createConversation({ agent_name: "jasmine_concierge", metadata: { name: "Jasmine concierge" } }).then(setConversation); }, []);
  useEffect(() => conversation?.id ? base44.agents.subscribeToConversation(conversation.id, (data) => setMessages(data.messages || [])) : undefined, [conversation?.id]);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);
  const send = async (value = input) => { const content = value.trim(); if (!content || !conversation || sending) return; setInput(""); setSending(true); await base44.agents.addMessage(conversation, { role: "user", content }); setSending(false); };
  return <><div className="min-h-[380px] space-y-3 py-5">{messages.length === 0 && <><p className="rounded-2xl bg-bl-panel p-4 text-sm leading-6 text-bl-ivory/80">Hey Baddie! It’s Jasmine. Tell me your city and I’ll help you find your vibe. Live BaddieClubs and weather data will be clearly labeled when connected.</p><JasmineQuickActions onChoose={send} /></>}{messages.map((message, index) => <p key={index} className={`max-w-[85%] rounded-2xl p-3 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-bl-pink text-bl-ink" : "bg-bl-panel text-bl-ivory"}`}>{message.content}</p>)}<div ref={endRef} /></div><form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex gap-2 border-t border-bl-ivory/10 pt-4"><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask Jasmine anything…" className="min-h-11 flex-1 rounded-full border border-bl-ivory/15 bg-bl-panel px-4 text-sm text-bl-ivory outline-none"/><button disabled={!input.trim() || sending} className="grid h-11 w-11 place-items-center rounded-full bg-bl-pink text-bl-ink disabled:opacity-50"><Send size={18} /></button></form></>;
}