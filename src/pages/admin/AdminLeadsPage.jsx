import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Search, FileDown, Mail, Phone } from "lucide-react";
import { downloadBlob } from "@/lib/adminPrintCards";

// Leads captured from creator contact forms and Baddie AI receptionist forms.
// Read from the stored records only — nothing here is generated or estimated.
export default function AdminLeadsPage() {
  const [leads, setLeads] = useState(null);
  const [term, setTerm] = useState("");

  useEffect(() => {
    base44.entities.ContactLead.list("-created_date", 500)
      .then((page) => setLeads(Array.isArray(page) ? page : page.items || []))
      .catch(() => setLeads([]));
  }, []);

  const shown = useMemo(() => {
    const needle = term.trim().toLowerCase();
    const list = leads || [];
    if (!needle) return list;
    return list.filter((l) => [l.name, l.email, l.phone, l.interest, l.message].filter(Boolean).join(" ").toLowerCase().includes(needle));
  }, [leads, term]);

  const exportCsv = () => {
    const header = "created_date,name,email,phone,interest,message,source";
    const lines = shown.map((l) => [l.created_date, l.name, l.email, l.phone, l.interest, l.message, l.source]
      .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
    downloadBlob([header, ...lines].join("\n"), `leads-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8");
  };

  if (leads === null) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-sm text-white/50 mt-1">{leads.length} captured from creator contact forms.</p>
        </div>
        <Button onClick={exportCsv} disabled={!shown.length} variant="outline" className="border-white/15 text-white hover:bg-white/5">
          <FileDown className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
        <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Search name, email, message"
          className="pl-9 bg-white/5 border-white/10" />
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-white/40 py-8 text-center">No leads captured yet.</p>
      ) : (
        <div className="space-y-2">
          {shown.map((lead) => (
            <div key={lead.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <p className="font-semibold">{lead.name || "Unnamed"}</p>
                {lead.interest && <span className="text-[10px] px-2 py-0.5 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-200">{lead.interest}</span>}
                <span className="text-[10px] text-white/30 ml-auto">{lead.created_date ? new Date(lead.created_date).toLocaleString() : ""}</span>
              </div>
              <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-white/50">
                {lead.email && <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1 hover:text-fuchsia-300"><Mail className="h-3 w-3" />{lead.email}</a>}
                {lead.phone && <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1 hover:text-fuchsia-300"><Phone className="h-3 w-3" />{lead.phone}</a>}
              </div>
              {lead.message && <p className="mt-2 text-sm text-white/70 whitespace-pre-wrap">{lead.message}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}