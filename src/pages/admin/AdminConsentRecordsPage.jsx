import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Search, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const CATEGORY_OPTIONS = [
  ["all", "All categories"],
  ["analytics", "Analytics granted"],
  ["advertising", "Advertising granted"],
  ["essentials", "Essentials only"],
];

const CHOICE_LABEL = {
  accept_all: "Accept all",
  essentials_only: "Essentials only",
  custom: "Custom",
  withdraw: "Withdrawn",
};

function when(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString();
  } catch (_e) {
    return "";
  }
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}

// Read-only consent records for staff. The server authorises every call; this
// screen never writes a decision.
export default function AdminConsentRecordsPage() {
  const [filters, setFilters] = useState({ search: "", category: "all", from: "", to: "" });
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [memberView, setMemberView] = useState(null);
  const [memberLoading, setMemberLoading] = useState(false);

  const load = useCallback(async (next = filters) => {
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("adminConsentRecords", { action: "list", ...next });
      setRows(res.data?.items || []);
      setTotal(res.data?.total || 0);
    } catch (err) {
      setError(err?.response?.status === 403 ? "Administrator access only." : "Consent records could not be loaded.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => load(filters), 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search, filters.category, filters.from, filters.to]);

  const openMember = async (row) => {
    if (row.user_id) {
      setMemberLoading(true);
      setMemberView({ title: row.member_email || row.user_id, items: [] });
      try {
        const res = await base44.functions.invoke("adminConsentRecords", { action: "member_history", user_id: row.user_id });
        setMemberView({ title: res.data?.member?.email || row.member_email || row.user_id, items: res.data?.items || [] });
      } catch (_err) {
        setMemberView({ title: row.member_email || row.user_id, items: [row] });
      } finally {
        setMemberLoading(false);
      }
      return;
    }
    setMemberView({ title: `Visitor ${row.visitor_id}`, items: rows.filter((item) => item.visitor_id === row.visitor_id) });
  };

  const exportCsv = () => {
    const header = ["Recorded at", "Member email", "Visitor id", "Decision", "Analytics", "Advertising", "Page", "Language", "Source", "Policy version"];
    const lines = rows.map((row) => [
      row.created_date || "",
      row.member_email || "",
      row.visitor_id || "",
      CHOICE_LABEL[row.choice] || row.choice || "",
      row.analytics ? "yes" : "no",
      row.advertising ? "yes" : "no",
      row.page || "",
      row.locale || "",
      row.source || "",
      row.policy_version || "",
    ].map(csvCell).join(","));
    const blob = new Blob([[header.map(csvCell).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `consent-records-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const rangeNote = useMemo(() => {
    if (filters.from && filters.to) return `${filters.from} to ${filters.to}`;
    if (filters.from) return `from ${filters.from}`;
    if (filters.to) return `to ${filters.to}`;
    return "all dates";
  }, [filters.from, filters.to]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-white">
            <ShieldCheck className="h-5 w-5 text-[#fa2d9b]" aria-hidden="true" />
            Consent Records
          </h1>
          <p className="mt-1 text-[13px] text-white/55">
            Every privacy decision, kept as history. Read only — only the member can change their own consent.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!rows.length}
          className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[12px] font-bold text-[#0b0b10] hover:bg-white/90 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export CSV
        </button>
      </div>

      <div className="grid gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" aria-hidden="true" />
          <input
            value={filters.search}
            onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
            placeholder="Search email, visitor id or page"
            className="h-9 w-full rounded-lg border border-white/15 bg-black/40 pl-8 pr-3 text-[13px] text-white placeholder:text-white/35"
          />
        </label>
        <select
          value={filters.category}
          onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
          className="h-9 rounded-lg border border-white/15 bg-black/40 px-2 text-[13px] text-white"
        >
          {CATEGORY_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={filters.from}
            onChange={(event) => setFilters((prev) => ({ ...prev, from: event.target.value }))}
            className="h-9 w-full rounded-lg border border-white/15 bg-black/40 px-2 text-[12px] text-white"
          />
          <input
            type="date"
            value={filters.to}
            onChange={(event) => setFilters((prev) => ({ ...prev, to: event.target.value }))}
            className="h-9 w-full rounded-lg border border-white/15 bg-black/40 px-2 text-[12px] text-white"
          />
        </div>
      </div>

      <p className="text-[12px] text-white/45">{total} record{total === 1 ? "" : "s"} · {rangeNote}</p>

      {error ? <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-[13px] text-rose-200">{error}</p> : null}
      {loading ? <p className="text-[13px] text-white/50">Loading records…</p> : null}

      {!loading && !error ? (
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-white/[0.05] text-[11px] uppercase tracking-wide text-white/45">
              <tr>
                <th className="px-3 py-2 font-semibold">When</th>
                <th className="px-3 py-2 font-semibold">Who</th>
                <th className="px-3 py-2 font-semibold">Decision</th>
                <th className="px-3 py-2 font-semibold">Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.03]">
                  <td className="px-3 py-2 text-white/70">{when(row.created_date)}</td>
                  <td className="px-3 py-2">
                    <button type="button" onClick={() => openMember(row)} className="text-left text-[#fa2d9b] hover:underline">
                      {row.member_email || row.member_name || `Visitor ${String(row.visitor_id || "").slice(0, 10)}`}
                    </button>
                    {row.user_id ? <span className="ml-1 text-[10px] text-white/35">member</span> : null}
                  </td>
                  <td className="px-3 py-2 text-white/70">
                    {CHOICE_LABEL[row.choice] || row.choice}
                    <span className="ml-1 text-[10px] text-white/40">
                      {row.analytics ? "A" : ""}{row.analytics && row.advertising ? "+" : ""}{row.advertising ? "Ad" : ""}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-white/50">{row.page || "/"}</td>
                </tr>
              ))}
              {!rows.length ? (
                <tr><td colSpan={4} className="px-3 py-6 text-center text-white/45">No consent records match these filters.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      ) : null}

      <Dialog open={!!memberView} onOpenChange={(open) => { if (!open) setMemberView(null); }}>
        <DialogContent className="max-h-[85vh] w-[calc(100vw-24px)] max-w-lg overflow-y-auto rounded-2xl border-white/15 bg-[#0b0b10] text-white">
          <DialogHeader>
            <DialogTitle className="text-left text-base font-bold">Consent history · {memberView?.title}</DialogTitle>
          </DialogHeader>
          {memberLoading ? <p className="text-[13px] text-white/50">Loading history…</p> : null}
          <ul className="divide-y divide-white/10">
            {(memberView?.items || []).map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[12px]">
                <span className="text-white/75">
                  {CHOICE_LABEL[row.choice] || row.choice}
                  <span className="text-white/40"> · {row.page || "/"}</span>
                </span>
                <span className="text-white/45">{when(row.created_date)}</span>
              </li>
            ))}
            {!memberLoading && !(memberView?.items || []).length ? (
              <li className="py-3 text-[13px] text-white/45">No records for this person.</li>
            ) : null}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}