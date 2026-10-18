import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import JasmineAccessGate from "@/components/jasmine/JasmineAccessGate";
import JasmineConversation from "@/components/jasmine/JasmineConversation";

export default function JasmineConcierge() {
  return <main className="min-h-screen bg-bl-ink px-5 py-8 text-bl-ivory"><section className="mx-auto max-w-2xl"><Link to="/" className="inline-flex items-center gap-2 text-sm text-bl-ivory/65 hover:text-bl-ivory"><ArrowLeft size={16} />Home</Link><header className="mt-8"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-bl-pink"><Sparkles size={15} />Premium concierge</p><h1 className="mt-3 font-display text-4xl font-bold">Jasmine AI</h1><p className="mt-3 max-w-xl text-bl-ivory/70">Your personal guide to nightlife, events, plans, and your Baddie ecosystem.</p></header><JasmineAccessGate><JasmineConversation /></JasmineAccessGate></section></main>;
}