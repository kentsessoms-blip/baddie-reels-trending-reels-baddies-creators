import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

export default function AdminAuditLog() {
  const [items, setItems] = useState(null);
  useEffect(() => {
    base44.entities.AdminAuditLog.filter({}, "-created_date", 200)
      .then((r) => setItems(r.items || []))
      .catch(() => setItems([]));
  }, []);

  if (items === null) return <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" />;
  if (items.length === 0) return <p className="text-white/40 text-sm py-8 text-center">No admin actions logged yet.</p>;

  return (
    <div className="rounded-2xl border border-white/10 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
          <tr>
            <th className="text-left px-4 py-3 font-medium">When</th>
            <th className="text-left px-4 py-3 font-medium">Action</th>
            <th className="text-left px-4 py-3 font-medium">Target</th>
            <th className="text-left px-4 py-3 font-medium">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {items.map((a) => (
            <tr key={a.id} className="hover:bg-white/[0.02]">
              <td className="px-4 py-3 text-xs text-white/50 whitespace-nowrap">{new Date(a.created_date).toLocaleString()}</td>
              <td className="px-4 py-3"><span className="px-2 py-1 rounded text-[11px] bg-fuchsia-500/15 text-fuchsia-300">{a.action}</span></td>
              <td className="px-4 py-3 text-xs text-white/60">{a.target_email || a.target_user_id?.slice(0, 8) || "—"}</td>
              <td className="px-4 py-3 text-xs text-white/50 font-mono max-w-md truncate">{a.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}