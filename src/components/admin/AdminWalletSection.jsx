import React, { useState } from "react";
import AdminWalletTest from "@/components/admin/AdminWalletTest";
import AdminGoogleWalletTest from "@/components/admin/AdminGoogleWalletTest";

// Wallet tooling for both providers behind one tab pair.
const TABS = [
  { id: "apple", label: "Apple Wallet" },
  { id: "google", label: "Google Wallet" },
];

export default function AdminWalletSection() {
  const [tab, setTab] = useState("apple");
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${tab === t.id ? "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30" : "text-white/50 border-white/10 hover:text-white"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "apple" ? <AdminWalletTest /> : <AdminGoogleWalletTest />}
    </div>
  );
}