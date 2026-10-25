import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { buildImport, importRecords, MAX_IMPORT_ROWS } from "@/lib/linkImport";
import { CircleAlert, CircleCheck, FileUp, Import, ListChecks, Loader2 } from "lucide-react";
import LinkImportReviewRow from "@/components/profile/LinkImportReviewRow";

const EXAMPLE = [
  "Instagram, https://instagram.com/yourhandle",
  "https://tiktok.com/@yourhandle",
  "💎 Book me | https://booksy.com/en-us/yourlink",
].join("\n");

// Bring an existing link list over in one go: paste it (or drop the CSV/JSON file
// another platform gave you), check what we found, then add it all at once.
export default function LinkImportPanel({ profile, onOpenTab }) {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [links, setLinks] = useState([]);
  const [rows, setRows] = useState([]);
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(0);

  useEffect(() => {
    let active = true;
    base44.entities.BaddieLink.filter({ profile_id: profile.id }, "order", 200)
      .then((existing) => { if (active) setLinks(existing || []); })
      .catch(() => {});
    return () => { active = false; };
  }, [profile?.id]);

  const parsed = useMemo(() => buildImport(text, links), [text, links]);
  useEffect(() => { setRows(parsed.rows); }, [parsed]);

  // The file is read in the browser to fill the box below — it is never uploaded.
  const readFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFileName(file.name);
      setText(String(reader.result || ""));
      setImported(0);
    };
    reader.onerror = () => toast({
      title: "We couldn't read that file",
      description: "Open it, copy the links and paste them instead.",
      variant: "destructive",
    });
    reader.readAsText(file);
  };

  const update = (key, patch) => setRows((previous) => previous.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  const remove = (key) => setRows((previous) => previous.filter((row) => row.key !== key));

  const ready = rows.filter((row) => row.label.trim() && row.url);
  const newLines = text.trim() ? text.trim().split(/\r?\n/).filter((line) => line.trim()).length : 0;

  const runImport = async () => {
    if (!ready.length) return;
    setImporting(true);
    try {
      const startOrder = links.reduce((max, link) => Math.max(max, link.order || 0), 0) + 1;
      await base44.entities.BaddieLink.bulkCreate(importRecords(ready, profile, startOrder));
      const existing = await base44.entities.BaddieLink.filter({ profile_id: profile.id }, "order", 200);
      setLinks(existing || []);
      setImported(ready.length);
      setText("");
      setFileName("");
      setRows([]);
      toast({
        title: `${ready.length} link${ready.length === 1 ? "" : "s"} added`,
        description: "They are on your Baddie page now.",
      });
    } catch (error) {
      toast({ title: "Import failed", description: error?.response?.data?.error || error.message, variant: "destructive" });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Import className="h-5 w-5 text-fuchsia-400" /> Import your links
        </h2>
        <p className="mt-1 text-sm text-white/50">
          Already have a Linktree, Beacons or a list in your notes? Paste it here and we turn it into your Baddie page — labels, icons and sections are filled in for you.
        </p>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-widest text-white/30">1 · Paste or drop your links</p>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10">
            <FileUp className="h-3.5 w-3.5" /> {fileName || "Choose a .csv / .json / .txt file"}
            <input
              type="file"
              accept=".csv,.json,.txt,text/csv,application/json,text/plain"
              className="hidden"
              onChange={(event) => readFile(event.target.files?.[0])}
            />
          </label>
        </div>

        <Textarea
          value={text}
          onChange={(event) => { setText(event.target.value); setImported(0); }}
          rows={7}
          placeholder={EXAMPLE}
          className="min-h-[150px] bg-white/5 border-white/10 font-mono text-xs"
        />

        <p className="text-[11px] leading-relaxed text-white/35">
          Any of these work: one link per line · “Label, link” · a row copied from a spreadsheet · a Linktree or Beacons JSON export · a CSV or text file. Links with no label get the platform name, and links already on your page are skipped.
        </p>

        {newLines > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CircleCheck className="h-3.5 w-3.5" /> {ready.length} ready to add
            </span>
            {parsed.duplicates > 0 && <span className="text-white/40">{parsed.duplicates} already on your page</span>}
            {parsed.skipped > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-300">
                <CircleAlert className="h-3.5 w-3.5" /> {parsed.skipped} line{parsed.skipped === 1 ? "" : "s"} we couldn't read
              </span>
            )}
            {parsed.over > 0 && <span className="text-white/40">{parsed.over} over the {MAX_IMPORT_ROWS}-link limit for one import</span>}
          </div>
        )}
      </div>

      {ready.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-white/30">
              <ListChecks className="h-3.5 w-3.5" /> 2 · Check them over
            </p>
            <button type="button" onClick={() => setRows([])} className="text-xs text-white/40 underline hover:text-white/70">
              Clear all
            </button>
          </div>
          <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
            {rows.map((row) => (
              <LinkImportReviewRow
                key={row.key}
                row={row}
                onChange={(patch) => update(row.key, patch)}
                onRemove={() => remove(row.key)}
              />
            ))}
          </div>
        </div>
      )}

      {imported > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4">
          <p className="flex items-center gap-2 text-sm text-emerald-200">
            <CircleCheck className="h-4 w-4" /> {imported} link{imported === 1 ? "" : "s"} added to your page.
          </p>
          <Button onClick={() => onOpenTab?.("links")} variant="outline" className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10">
            Review them in Links
          </Button>
        </div>
      )}

      <Button
        onClick={runImport}
        disabled={importing || ready.length === 0}
        className="w-full rounded-xl bg-gradient-to-r from-fuchsia-500 to-pink-500"
      >
        {importing ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Import className="mr-1 h-4 w-4" /> Add {ready.length || ""} link{ready.length === 1 ? "" : "s"} to my page</>}
      </Button>
    </div>
  );
}