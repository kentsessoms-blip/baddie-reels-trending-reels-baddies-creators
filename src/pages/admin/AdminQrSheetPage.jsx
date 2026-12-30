import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Search, QrCode, FileDown, AlertTriangle } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { buildQrSheetPdf } from "@/lib/qrSheetPdf";

// QR Sheet — pick a batch of cards and get one print-ready PDF of just their
// QR codes. The rows come from the admin-only print endpoint with qr_only, so
// reading codes here never issues or rotates an activation slip.
const STATUS_OPTIONS = [
  { id: "", label: "All statuses" },
  { id: "active", label: "Active" },
  { id: "pending", label: "Pending" },
  { id: "disabled", label: "Disabled" },
];

const TYPE_OPTIONS = [
  { id: "", label: "Paid and free" },
  { id: "paid", label: "Paid only" },
  { id: "free", label: "Free giveaway only" },
];

export default function AdminQrSheetPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [batchType, setBatchType] = useState("");
  const [limit, setLimit] = useState(50);
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setRows(null);
    try {
      const { data } = await base44.functions.invoke("adminPrintCards", {
        status,
        batch_type: batchType,
        query: query.trim(),
        limit,
        qr_only: true,
      });
      setRows(data?.cards || []);
    } catch (e) {
      setRows([]);
      toast({ title: e.response?.data?.error || "Nothing to export", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const download = () => {
    if (!rows?.length) return;
    const doc = buildQrSheetPdf(rows);
    doc.save(`baddielink-qr-codes-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">QR Sheet</h1>
        <p className="text-sm text-white/50 mt-1">
          Select a batch and export one PDF of its QR codes at 300dpi. Each code opens that card's own tap URL on baddie.id.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="text-[10px] uppercase tracking-wider text-white/40">Filter</label>
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Card code or handle"
            className="mt-1 bg-white/5 border-white/10" />
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-wider text-white/40">Batch</label>
          <select value={batchType} onChange={(e) => setBatchType(e.target.value)}
            className="mt-1 block h-9 rounded-md bg-white/5 border border-white/10 px-3 text-sm">
            {TYPE_OPTIONS.map((t) => <option key={t.id} value={t.id} className="bg-[#0c0f14]">{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-wider text-white/40">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}
            className="mt-1 block h-9 rounded-md bg-white/5 border border-white/10 px-3 text-sm">
            {STATUS_OPTIONS.map((s) => <option key={s.id} value={s.id} className="bg-[#0c0f14]">{s.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-wider text-white/40">How many</label>
          <Input type="number" min={1} max={500} value={limit} onChange={(e) => setLimit(Number(e.target.value))}
            className="mt-1 w-24 bg-white/5 border-white/10" />
        </div>
        <Button onClick={load} disabled={loading} className="bg-fuchsia-500 hover:bg-fuchsia-400 text-white">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Load codes
        </Button>
      </div>

      {rows && rows.length === 0 && (
        <p className="text-sm text-white/40 flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> No cards matched that selection.</p>
      )}

      {rows && rows.length > 0 && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={download} className="bg-white text-black hover:bg-white/90">
              <FileDown className="h-4 w-4" /> Download QR PDF ({rows.length})
            </Button>
            <span className="text-xs text-white/40">
              Letter · 3 × 4 per page · {Math.ceil(rows.length / 12)} page{Math.ceil(rows.length / 12) === 1 ? "" : "s"} · 300dpi
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {rows.slice(0, 12).map((row) => (
              <div key={row.card_code} className="rounded-xl border border-white/10 bg-white p-2 text-center">
                <img src={row.qr_png} alt={`QR for ${row.card_code}`} className="mx-auto w-full max-w-[120px]" />
                <p className="mt-1 font-mono text-[10px] font-bold text-black">{row.card_code}</p>
              </div>
            ))}
          </div>
          {rows.length > 12 && (
            <p className="text-[11px] text-white/40">Showing the first 12 codes. The PDF contains all {rows.length}.</p>
          )}
        </>
      )}

      {!rows && !loading && (
        <p className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-10 text-center text-sm text-white/40 flex items-center justify-center gap-2">
          <QrCode className="h-4 w-4" /> Choose a batch above to build the sheet.
        </p>
      )}
    </div>
  );
}