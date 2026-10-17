import React, { useEffect, useRef, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import DesignerMessage from "@/components/designer/DesignerMessage";

const STARTERS = ["Help me pair my NFC card", "Check whether my card is active", "How do I test my card?"];

export default function NfcPairingChat() {
  const [conversation, setConversation] = useState(null), [messages, setMessages] = useState([]), [input, setInput] = useState(""), [sending, setSending] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { base44.agents.createConversation({ agent_name: "nfc_pairing_guide", metadata: { name: "NFC pairing" } }).then(setConversation); }, []);
  useEffect(() => conversation?.id ? base44.agents.subscribeToConversation(conversation.id, (data) => setMessages(data.messages || [])) : undefined, [conversation?.id]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  const send = async (text) => { const content = (text ?? input).trim(); if (!content || !conversation || sending) return; setInput(""); setSending(true); await base44.agents.addMessage(conversation, { role: "user", content }); setSending(false); };
  return <div className="flex min-h-0 flex-1 flex-col">
    <div className="flex-1 space-y-3 overflow-y-auto px-4 py-5">{messages.length === 0 && <div className="py-10 text-center"><p className="mb-4 text-sm text-white/70">I’ll help you safely connect your physical card to your BaddieLink profile.</p><div className="flex flex-wrap justify-center gap-2">{STARTERS.map((text) => <button key={text} type="button" onClick={() => send(text)} className="rounded-full border border-pink-500/40 px-3 py-1.5 text-xs text-pink-200 hover:bg-pink-500/10">{text}</button>)}</div></div>}{messages.map((message, index) => <DesignerMessage key={index} message={message} />)}{sending && <Loader2 className="h-4 w-4 animate-spin text-white/50" />}<div ref={endRef} /></div>
    <form onSubmit={(event) => { event.preventDefault(); send(); }} className="flex gap-2 border-t border-white/10 p-4"><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about pairing your card…" className="flex-1 rounded-full bg-white/10 px-4 py-2.5 text-sm outline-none placeholder:text-white/40" /><Button type="submit" disabled={!conversation || sending || !input.trim()} className="rounded-full bg-pink-500 text-black hover:bg-pink-400"><Send className="h-4 w-4" /></Button></form>
  </div>;
}