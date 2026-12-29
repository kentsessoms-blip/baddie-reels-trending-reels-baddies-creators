import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import useMobileRefresh from "@/hooks/useMobileRefresh";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { csvCell as csvValue } from "@/lib/tapContactTools";



export default function LegacyContactLeadsPanel({ profile }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  useMobileRefresh(async () => {
    const rows = await base44.entities.ContactLead.filter({ profile_id: profile.id, owner_id: profile.created_by_id }, "-created_date", 500);
    setLeads(rows);
  }, !!profile?.id);

  useEffect(() => {
    base44.entities.ContactLead.filter({ profile_id: profile.id, owner_id: profile.created_by_id }, "-created_date", 500)
      .then(setLeads)
      .finally(() => setLoading(false));
  }, [profile.id]);

  const exportLeads = () => {
    const rows = [["Name", "Email", "Phone", "Service", "Preferred date", "Preferred time", "Message", "Source", "Submitted"]].concat(
      leads.map((lead) => [
        lead.name,
        lead.email,
        lead.phone,
        lead.interest,
        lead.preferred_date,
        lead.preferred_time,
        lead.message,
        lead.source === "booking_request" ? "Booking request" : lead.source === "ai_receptionist" ? "AI receptionist" : "Contact form",
        new Date(lead.created_date).toLocaleString(),
      ])
    );
    const file = new Blob([rows.map((row) => row.map(csvValue).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${profile.username}-contacts.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="grid min-h-40 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;

  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Visitor contacts</h2>
          <p className="mt-1 text-sm text-white/55">
            {leads.length} saved contact{leads.length === 1 ? "" : "s"}
            {leads.some((lead) => lead.source === "ai_receptionist") && " · some collected by your AI receptionist"}
          </p>
        </div>
        <Button onClick={exportLeads} disabled={!leads.length} className="rounded-full bg-fuchsia-500 text-white hover:bg-fuchsia-400"><Download className="mr-1.5 h-4 w-4" /> Export CSV</Button>
      </div>

      {leads.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/50">No visitor contacts yet.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {leads.map((lead) => (
            <article key={lead.id} className="rounded-xl border border-white/10 bg-black/20 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="flex flex-wrap items-center gap-2 font-semibold">
                  {lead.name}
                  {lead.source === "booking_request" ? (
                    <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-200">Booking request</span>
                  ) : lead.source === "ai_receptionist" && (
                    <span className="rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fuchsia-200">AI receptionist</span>
                  )}
                </h3>
                <time className="text-xs text-white/40">{new Date(lead.created_date).toLocaleDateString()}</time>
              </div>
              <p className="mt-1 block text-sm text-fuchsia-300 break-all">{lead.email}</p>
              {lead.phone && <p className="mt-1 text-sm text-white/65">{lead.phone}</p>}
              {lead.interest && <p className="mt-1 text-sm text-white/65">{lead.request_type === "booking" ? "Service" : "Interested in"}: {lead.interest}</p>}
              {lead.preferred_date && <p className="mt-1 text-sm text-sky-200">Requested: {new Date(`${lead.preferred_date}T00:00:00`).toLocaleDateString()}{lead.preferred_time ? `, ${lead.preferred_time}` : ""}</p>}
              {lead.message && <p className="mt-3 whitespace-pre-wrap text-sm text-white/75">{lead.message}</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}