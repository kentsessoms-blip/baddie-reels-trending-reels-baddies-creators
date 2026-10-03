import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, ShieldCheck } from "lucide-react";
import GoogleWalletChecklist from "@/components/admin/GoogleWalletChecklist";
import { GOOGLE_WALLET_CAPABILITY, GOOGLE_WALLET_OWNER_STEPS } from "@/lib/googleWalletSteps";

export default function AdminGoogleWalletTest() {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [testerInput, setTesterInput] = useState("");
  const [tester, setTester] = useState("");
  const [testResult, setTestResult] = useState(null);

  const call = async (action, extra = {}) => {
    setBusy(action); setError(""); setNotice("");
    try {
      const { data } = await base44.functions.invoke("adminGoogleWalletSetup", { action, ...extra });
      return data;
    } catch (e) {
      const d = e.response?.data;
      setError([d?.error, d?.detail].filter(Boolean).join(" — ") || "The request could not complete.");
      return null;
    } finally { setBusy(""); }
  };

  const loadStatus = async () => {
    const data = await call("status");
    if (!data) return;
    setStatus(data);
    setTester((prev) => (prev && (data.testers || []).includes(prev) ? prev : (data.testers || [])[0] || ""));
  };
  useEffect(() => { loadStatus(); }, []);

  const verify = async () => {
    const data = await call("verify");
    if (!data) return;
    setTestResult(null);
    setNotice(data.detail);
    await loadStatus();
  };

  const saveTesters = async () => {
    const list = testerInput.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
    if (!list.length) { setError("Enter at least one Google account email."); return; }
    const data = await call("set_testers", { tester_emails: list });
    if (!data) return;
    setTesterInput("");
    setNotice("Tester list saved.");
    await loadStatus();
  };

  const setMode = async (issuer_mode) => {
    const data = await call("set_issuer_mode", { issuer_mode });
    if (data) await loadStatus();
  };

  const setProduction = async (enabled) => {
    if (enabled && !window.confirm("Enable Google Wallet passes for members? Do this only after the Android save, open, QR, tenant isolation and privacy tests pass.")) return;
    const data = await call("set_production_issuance", { enabled });
    if (data) await loadStatus();
  };

  const issueTest = async () => {
    if (!tester) return;
    const data = await call("issue_test", { tester_email: tester });
    if (data) { setTestResult(data); await loadStatus(); }
  };

  const verified = !!status?.verified_at;
  const canIssue = verified && (status?.testers || []).length > 0;

  return (
    <section className="rounded-xl border border-border bg-card text-card-foreground p-6 space-y-5 max-w-3xl">
      <header className="space-y-2">
        <h2 className="text-xl font-heading font-semibold flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-fuchsia-400" /> Google Wallet TEST (Android)
        </h2>
        <p className="text-sm text-muted-foreground">
          Admin-only setup and Android testing for the supported Google Wallet generic pass. Member issuance stays switched off here,
          and trial entitlement never changes that.
        </p>
        <ul className="text-xs text-muted-foreground list-disc pl-5 space-y-1">
          {GOOGLE_WALLET_CAPABILITY.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </header>

      {busy && <Loader2 className="h-5 w-5 animate-spin" aria-label="Working" />}
      {error && <p role="alert" className="text-destructive text-sm">{error}</p>}
      {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}

      <GoogleWalletChecklist status={status} />

      <div className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-4">
        <h3 className="font-semibold">Owner actions</h3>
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy === "verify" || !status} onClick={verify}>Run live verification</Button>
        </div>
        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-muted-foreground" htmlFor="issuer-mode">Issuer account mode</label>
          <select
            id="issuer-mode"
            value={status?.issuer_mode || "unset"}
            onChange={(e) => setMode(e.target.value)}
            className="w-full max-w-xs rounded-lg border border-white/15 bg-transparent px-3 py-2 text-sm"
          >
            <option value="unset">Not set</option>
            <option value="demo">Demo mode</option>
            <option value="production">Production (publishing access)</option>
          </select>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[220px] space-y-1">
            <label className="text-xs uppercase tracking-wider text-muted-foreground" htmlFor="testers">Authorized test Google accounts (comma separated)</label>
            <Input id="testers" value={testerInput} onChange={(e) => setTesterInput(e.target.value)} placeholder="tester@gmail.com" />
          </div>
          <Button variant="outline" disabled={busy === "set_testers"} onClick={saveTesters}>Save testers</Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Allowed testers: {(status?.testers || []).join(", ") || "none yet"}
        </p>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-4">
        <h3 className="font-semibold">TEST pass</h3>
        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1">
            <label className="text-xs uppercase tracking-wider text-muted-foreground" htmlFor="tester-select">Issue to authorized tester</label>
            <select
              id="tester-select"
              value={tester}
              onChange={(e) => setTester(e.target.value)}
              className="rounded-lg border border-white/15 bg-transparent px-3 py-2 text-sm"
            >
              {(status?.testers || []).length === 0 && <option value="">No testers added</option>}
              {(status?.testers || []).map((email) => <option key={email} value={email}>{email}</option>)}
            </select>
          </div>
          <Button disabled={!canIssue || busy === "issue_test"} onClick={issueTest}>Create TEST pass</Button>
        </div>
        {!verified && <p className="text-xs text-amber-200/80">Run a successful live verification first.</p>}

        {testResult && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2 text-sm">
            <p className="font-semibold text-emerald-200">TEST pass ready</p>
            <a className="inline-block underline font-medium" href={testResult.save_url} target="_blank" rel="noreferrer">
              Save to Google Wallet (open on the tester's Android device)
            </a>
            <p className="text-xs text-white/70 break-all">Object: {testResult.object_id}</p>
            <p className="text-xs text-white/70 break-all">QR opens: {testResult.test_qr_target}</p>
            <p className="text-xs text-white/60">{testResult.demo_note}</p>
            <p className="text-xs text-white/60">{testResult.publishing_note}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
          <Button
            variant={status?.production_issuance_enabled ? "outline" : "secondary"}
            disabled={busy === "set_production_issuance" || (!verified && !status?.production_issuance_enabled)}
            onClick={() => setProduction(!status?.production_issuance_enabled)}
          >
            {status?.production_issuance_enabled ? "Disable member issuance" : "Enable member issuance"}
          </Button>
          <p className="text-xs text-muted-foreground">
            {status?.production_issuance_enabled
              ? "Member passes can be issued to entitled profiles."
              : "Members cannot generate Google Wallet passes yet. Apple Wallet setup is untouched."}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 p-5">
        <h3 className="font-semibold">Exact secure configuration steps</h3>
        <ol className="mt-3 space-y-3">
          {GOOGLE_WALLET_OWNER_STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-3 text-sm">
              <span className="grid place-items-center w-6 h-6 shrink-0 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-xs font-bold">{i + 1}</span>
              <span className="min-w-0">
                <span className="block font-medium">{step.title}</span>
                <span className="block text-xs text-muted-foreground">{step.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}