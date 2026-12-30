import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Printer, FileDown, Search, AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { buildCardsPdf, buildCardsCsv, downloadBlob } from "@/lib/adminPrintCards";
import CardShareActions from "@/components/admin/CardShareActions";

// Print Card — a single card (made on the spot for someone new, or found by an
// existing member's number) or a whole batch. Data, member numbers and the QR
// payloads come from the admin-only server function, so the printed QR always
// encodes that card's own tap URL on the canonical domain.

const STATUS_OPTIONS = [
  { id: "", label: "All statuses" },
  { id: "active", label: "Active" },
  { id: "pending", label: "Pending" },
  { id: "disabled", label: "Disabled" },
];

export default function AdminPrintCardPage() {
  const [mode, setMode] = useState("single");
  // Inside Single card: a brand-new card for someone with no account (the
  // default), or a card found by an existing member's number.
  const [singleKind, setSingleKind] = useState("new");
  const [recipientName, setRecipientName] = useState("");
  const [memberNumber, setMemberNumber] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  // Paid is the default run: every card printed for handing to someone comes
  // with its activation slip. Free giveaway cards must be chosen on purpose.
  const [batchType, setBatchType] = useState("paid");
  const [limit, setLimit] = useState(50);
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [omitSlips, setOmitSlips] = useState(false);
  const [assignment, setAssignment] = useState(null);

  // Deep link from the Cards list: ?code=BL000001 prints that one card.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (!code) return;
    setMode("batch");
    setLoading(true);
    base44.functions.invoke("adminPrintCards", { card_codes: [code] })
      .then(({ data }) => setRows(data?.cards || []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  // One card is real inventory, so a double click must never make two.
  const busy = useRef(false);

  const load = async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setRows(null);
    try {
      const payload = mode === "single"
        ? singleKind === "new"
          ? {
              create_new: true,
              batch_type: batchType,
              recipient_name: recipientName.trim(),
              recipient_email: recipientEmail.trim(),
              recipient_phone: recipientPhone.trim(),
            }
          : { member_number: memberNumber.trim(), recipient_email: recipientEmail.trim(), recipient_phone: recipientPhone.trim() }
        : { status, query: query.trim(), limit, batch_type: batchType };
      const { data } = await base44.functions.invoke("adminPrintCards", payload);
      setRows(data?.cards || []);
      setAssignment(data?.assignment || null);
      if (payload.create_new && data?.cards?.length) {
        toast({ title: `${data.cards[0].card_code} created`, description: "Ready to print." });
      }
    } catch (e) {
      setRows([]);
      setAssignment(null);
      toast({ title: e.response?.data?.error || "Nothing to print", variant: "destructive" });
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    if (!rows?.length) return;
    const doc = buildCardsPdf(rows, { omitSlips });
    doc.save(`baddie-cards-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const downloadCsv = () => {
    if (!rows?.length) return;
    downloadBlob(buildCardsCsv(rows), `baddie-cards-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8");
  };

  // Removes the card from the registry for good. The server checks the admin
  // role, records the deletion in the audit log and refuses without confirm.
  const removeCard = async (row) => {
    const owner = row.username ? `@${row.username}` : row.member_name;
    const warning = owner
      ? `Delete ${row.card_code}? It is linked to ${owner}. This removes it from the registry permanently.`
      : `Delete ${row.card_code}? This removes it from the registry permanently.`;
    if (!window.confirm(warning)) return;
    try {
      await base44.functions.invoke("manageNfcProducts", { action: "delete_card", card_code: row.card_code, confirm: true });
      setRows((prev) => (prev || []).filter((r) => r.card_code !== row.card_code));
      toast({ title: `${row.card_code} deleted` });
    } catch (e) {
      toast({ title: e.response?.data?.error || "Unable to delete that card", variant: "destructive" });
    }
  };

  // Turns an unclaimed giveaway card into a paid one, so it prints with its
  // slip. Claimed cards are refused by the server and stay as they are.
  const convertToPaid = async (row) => {
    if (!window.confirm(`Convert ${row.card_code} to a paid card? It will get an activation code and print with its slip.`)) return;
    try {
      await base44.functions.invoke("manageNfcProducts", { action: "convert_to_paid", card_code: row.card_code });
      const { data } = await base44.functions.invoke("adminPrintCards", { card_codes: [row.card_code] });
      const fresh = data?.cards?.[0];
      setRows((prev) => (prev || []).map((r) => (r.card_code === row.card_code ? { ...r, ...(fresh || { batch_type: "paid" }) } : r)));
      toast({ title: `${row.card_code} is now a paid card`, description: "Its slip code is ready to print." });
    } catch (e) {
      toast({ title: e.response?.data?.error || "Unable to convert that card", variant: "destructive" });
    }
  };

  const slipCount = omitSlips ? 0 : (rows || []).filter((r) => r.slip_secret && r.batch_type !== "free").length;
  const pageCount = (rows?.length || 0) + slipCount;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Print Card</h1>
        <p className="text-sm text-white/50 mt-1">
          Print-ready CR80 cards at 300dpi. Each QR encodes that card's own tap URL on baddie.id.
        </p>
      </div>

      <div className="flex gap-2">
        {[["single", "Single card"], ["batch", "Batch"]].map(([id, label]) => (
          <button key={id} onClick={() => { setMode(id); setRows(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${mode === id ? "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30" : "text-white/50 border-white/10 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>

      {mode === "single" ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-4">
          <div className="grid sm:grid-cols-2 gap-2">
            {[
              {
                id: "new",
                label: "For someone new",
                help: "No account needed. You get the card and its slip, and they claim it when they are ready.",
              },
              {
                id: "existing",
                label: "For an existing member",
                help: "Find their card by member number, then print it.",
              },
            ].map((option) => (
              <button key={option.id}
                onClick={() => { setSingleKind(option.id); setRows(null); setAssignment(null); }}
                className={`rounded-xl border p-3 text-left transition ${singleKind === option.id ? "bg-fuchsia-500/10 border-fuchsia-500/40" : "border-white/10 hover:border-white/25"}`}>
                <p className={`text-sm font-semibold ${singleKind === option.id ? "text-fuchsia-200" : "text-white"}`}>{option.label}</p>
                <p className="text-[11px] text-white/45 mt-1 leading-snug">{option.help}</p>
              </button>
            ))}
          </div>

          {singleKind === "new" ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/40">Card type</label>
                  <select value={batchType} onChange={(e) => setBatchType(e.target.value)}
                    className="mt-1 block h-9 rounded-md bg-white/5 border border-white/10 px-3 text-sm">
                    <option value="paid" className="bg-[#0c0f14]">Paid — card and activation slip</option>
                    <option value="free" className="bg-[#0c0f14]">Free giveaway — card only</option>
                  </select>
                </div>
                <div className="flex-1 min-w-[160px]">
                  <label className="text-[10px] uppercase tracking-wider text-white/40">Recipient name</label>
                  <Input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} placeholder="Optional"
                    className="mt-1 bg-white/5 border-white/10" />
                </div>
                <div className="flex-1 min-w-[160px]">
                  <label className="text-[10px] uppercase tracking-wider text-white/40">Recipient email</label>
                  <Input type="email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} placeholder="Optional"
                    className="mt-1 bg-white/5 border-white/10" />
                </div>
                <div className="flex-1 min-w-[140px]">
                  <label className="text-[10px] uppercase tracking-wider text-white/40">Recipient phone</label>
                  <Input type="tel" value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)} placeholder="Optional"
                    className="mt-1 bg-white/5 border-white/10" />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={load} disabled={loading} className="bg-fuchsia-500 hover:bg-fuchsia-400 text-white">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />} Create &amp; print card
                </Button>
                <span className="text-[11px] text-white/40">One new card ID, one QR, one activation code.</span>
              </div>
              <p className="text-[11px] text-white/40">
                All three fields are optional. An email that matches an existing account assigns the card to it. No match prints the card unassigned and sends nothing.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[240px]">
                  <label className="text-[10px] uppercase tracking-wider text-white/40">Member number</label>
                  <Input value={memberNumber} onChange={(e) => setMemberNumber(e.target.value)} placeholder="M04578463"
                    className="mt-1 bg-white/5 border-white/10 font-mono" />
                </div>
                <Button onClick={load} disabled={loading || !memberNumber.trim()} className="bg-fuchsia-500 hover:bg-fuchsia-400 text-white">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Find card
                </Button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/40">Recipient email</label>
                  <Input type="email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="member@email.com" className="mt-1 bg-white/5 border-white/10" />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-white/40">Recipient phone</label>
                  <Input type="tel" value={recipientPhone} onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="+1 305 555 0134" className="mt-1 bg-white/5 border-white/10" />
                </div>
              </div>
              <p className="text-[11px] text-white/40">
                An email that matches an existing account assigns the card to it. No match prints the card unassigned and sends nothing.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-4">
          <div>
            <p className="text-3xl font-black tracking-tight">{batchType === "paid" ? "PAID" : "FREE GIVEAWAY"}</p>
            <p className="text-xs text-white/50 mt-1">
              {batchType === "paid"
                ? "Each card prints with its activation slip: card, slip, card, slip."
                : "Card only. No slip and no activation code."}
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="text-[10px] uppercase tracking-wider text-white/40">Card type</label>
              <select value={batchType} onChange={(e) => setBatchType(e.target.value)}
                className="mt-1 block h-9 rounded-md bg-white/5 border border-white/10 px-3 text-sm">
                <option value="paid" className="bg-[#0c0f14]">Paid — card and activation slip</option>
                <option value="free" className="bg-[#0c0f14]">Free giveaway — card only</option>
              </select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-[10px] uppercase tracking-wider text-white/40">Filter</label>
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Card code or handle"
                className="mt-1 bg-white/5 border-white/10" />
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
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />} Load batch
            </Button>
          </div>
        </div>
      )}

      {assignment?.requested && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${assignment.matched ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "border-amber-500/30 bg-amber-500/10 text-amber-100"}`}>
          {assignment.note}
        </div>
      )}

      {rows && rows.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={downloadPdf} className="bg-white text-black hover:bg-white/90">
            <Printer className="h-4 w-4" /> Print PDF ({pageCount} pages)
          </Button>
          <Button onClick={downloadCsv} variant="outline" className="border-white/15 text-white hover:bg-white/5">
            <FileDown className="h-4 w-4" /> Card IDs CSV
          </Button>
          <label className="inline-flex items-center gap-2 text-xs text-white/60">
            <input type="checkbox" checked={omitSlips} onChange={(e) => setOmitSlips(e.target.checked)}
              className="h-4 w-4 rounded border-white/20 bg-white/5 accent-fuchsia-500" />
            Omit activation slips
          </label>
          <span className="text-xs text-white/40">
            CR80 · 3.375in × 2.125in · 300dpi · {rows.length} card(s) · {slipCount} slip(s)
          </span>
        </div>
      )}
      {rows && rows.some((r) => r.slip_secret) && !omitSlips && (
        <p className="text-[11px] text-white/40">
          Printing a slip issues a fresh activation code for each unclaimed paid card. An earlier slip for the same card stops working.
        </p>
      )}

      {rows && rows.length === 0 && (
        <p className="text-sm text-white/40 flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> No cards matched that selection.</p>
      )}

      {rows && rows.length > 0 && (
        <div className="rounded-2xl border border-white/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-3">Card</th>
                <th className="text-left px-4 py-3">Member</th>
                <th className="text-left px-4 py-3">Member #</th>
                <th className="text-left px-4 py-3">Tap URL</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Send</th>
                <th className="text-right px-4 py-3">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rows.map((row) => (
                <tr key={row.card_code} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-2.5 font-mono text-xs text-fuchsia-300">{row.card_code}</td>
                  <td className="px-4 py-2.5">
                    <p className="font-medium">{row.member_name || "Unassigned"}</p>
                    {row.username && <p className="text-[11px] text-white/40">@{row.username}</p>}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-white/60">{row.member_number || "—"}</td>
                  <td className="px-4 py-2.5 text-[11px] text-white/40 break-all">{row.tap_url}</td>
                  <td className="px-4 py-2.5 text-xs">
                    <span className={row.batch_type === "free" ? "text-white/50" : "text-fuchsia-300"}>
                      {row.batch_type === "free" ? "Free" : "Paid"}
                    </span>
                    {row.batch_type === "free" && row.status === "pending" && !row.member_name && !row.username && (
                      <button onClick={() => convertToPaid(row)}
                        className="mt-1 block text-[11px] text-emerald-300 hover:underline">
                        Convert to paid
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-white/50">{row.status}</td>
                  <td className="px-4 py-2.5"><CardShareActions card={row} /></td>
                  <td className="px-4 py-2.5 text-right">
                    <button onClick={() => removeCard(row)}
                      className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}