import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CreditCard, ShieldCheck } from "lucide-react";
import NfcPairingChat from "@/components/nfc/NfcPairingChat";

export default function NfcPairingAssistant() {
  return <div className="flex min-h-screen flex-col bg-[#0b0b12] text-white">
    <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3"><Link to="/dashboard" className="text-white/60 hover:text-white"><ArrowLeft className="h-5 w-5" /></Link><CreditCard className="h-5 w-5 text-pink-400" /><div><h1 className="font-bold">NFC Pairing Guide</h1><p className="text-xs text-white/50">Connect your physical card to your digital identity</p></div><ShieldCheck className="ml-auto h-5 w-5 text-emerald-300" /></header>
    <main className="mx-auto flex w-full max-w-2xl flex-1"><NfcPairingChat /></main>
  </div>;
}