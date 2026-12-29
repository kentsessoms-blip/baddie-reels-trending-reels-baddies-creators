import React, { useState } from "react";
import AdminOrdersPage from "@/pages/admin/AdminOrdersPage";
import AdminTapOrders from "@/components/admin/AdminTapOrders";

// Every order in one place: printed card orders and tap-product orders.
const TABS = [
  { id: "cards", label: "Card orders" },
  { id: "tap", label: "Tap orders" },
];

export default function AdminOrdersSection() {
  const [tab, setTab] = useState("cards");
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
      {tab === "cards" ? <AdminOrdersPage /> : <AdminTapOrders />}
    </div>
  );
}