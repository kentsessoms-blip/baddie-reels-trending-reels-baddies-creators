import React from "react";
import AdminReportedReels from "@/components/admin/AdminReportedReels";
import AdminAiHeldReels from "@/components/admin/AdminAiHeldReels";

// One simple place to watch what the community and the automated pass flagged,
// and to keep or remove a reel from it.
export default function AdminFlagsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Moderation flags</h1>
        <p className="mt-1 text-sm text-white/50">
          Member reports and automated holds on reels. Keep a reel to leave it live, or remove it to take it down.
        </p>
      </div>
      <AdminReportedReels />
      <AdminAiHeldReels />
    </div>
  );
}