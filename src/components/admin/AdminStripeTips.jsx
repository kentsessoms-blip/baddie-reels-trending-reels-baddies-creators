import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { AlertTriangle, CheckCircle2, CreditCard, Loader2, RefreshCw, RotateCcw } from "lucide-react";
import { money } from "@/lib/tipMoney";

const STATUS_STYLES = {
  active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  restricted: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  disabled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  not_started: "bg-white/5 text-white/50 border-white/10",
};

const WEBHOOK_URL = "https://baddietap.base44.app/functions/stripeConnectWebhook";

function dollars(cents) {
  return (Number(cents || 0) / 100).toFixed(2).replace(/\.00$/, "");
}

// Stripe integration status, tip settings and reporting for the owner.
// Live money stays off until the fee is saved, the terms are accepted here and
// the owner turns live on deliberately.
export default function AdminStripeTips() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    feePercent: "",
    presets: "",
    min: "",
    max: "",
    testMode: true,
    liveEnabled: false,
    terms: false,
  });

  const apply = (payload) => {
    setData(payload);
    const config = payload.config || {};
    setForm({
      feePercent: (Number(config.platform_fee_bps || 0) / 100).toFixed(2),
      presets: (config.presets_cents || []).map((value) => dollars(value)).join(", "),
      min: dollars(config.min_cents),
      max: dollars(config.max_cents),
      testMode: config.test_mode !== false,
      liveEnabled: config.live_enabled === true,
      terms: config.terms_accepted === true,
    });
  };

  const load = async () => {
    setError("");
    try {
      const response = await base44.functions.invoke("adminStripeTips", { action: "get" });
      apply(response.data);
    } catch (err) {
      setError(err?.response?.data?.error || "Unable to load tip settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const presets = form.presets
        .split(",")
        .map((value) => Math.round(Number(value.trim()) * 100))
        .filter((value) => Number.isFinite(value) && value > 0);
      const response = await base44.functions.invoke("adminStripeTips", {
        action: "save",
        platform_fee_bps: Math.round(Number(form.feePercent || 0) * 100),
        presets_cents: presets,
        min_cents: Math.round(Number(form.min || 1) * 100),
        max_cents: Math.round(Number(form.max || 500) * 100),
        test_mode: form.testMode,
        live_enabled: form.liveEnabled,
        terms_accepted: form.terms,
      });
      toast({ title: "Tip settings saved" });
      await load();
      if (response.data?.readiness?.allowed === false) {
        toast({ title: response.data.readiness.message, variant: "destructive" });
      }
    } catch (err) {
      toast({ title: err?.response?.data?.error || "Could not save", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const refund = async (tip) => {
    try {
      await base44.functions.invoke("adminStripeTips", { action: "refund", tip_id: tip.id });
      toast({ title: "Refund sent to Stripe" });
      await load();
    } catch (err) {
      toast({ title: err?.response?.data?.error || "Refund failed", variant: "destructive" });
    }
  };

  const sync = async (account) => {
    try {
      await base44.functions.invoke("adminStripeTips", { action: "sync", stripe_account_id: account.stripe_account_id });
      toast({ title: "Account synced" });
      await load();
    } catch (err) {
      toast({ title: err?.response?.data?.error || "Sync failed", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-white/50">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading Stripe tip settings
      </div>
    );
  }

  if (error) {
    return <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">{error}</p>;
  }

  const readiness = data?.readiness || {};
  const totals = data?.totals || {};
  const config = data?.config || {};
  const currency = config.currency || "usd";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/10 p-4">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <CreditCard className="h-4 w-4 text-fuchsia-400" /> Stripe Connect status
        </h2>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <p className="text-white/60">
            Stripe key: <span className="font-semibold text-white">{data?.key_mode === "live" ? "Live key" : data?.key_mode === "test" ? "Test key" : "Not set"}</span>
          </p>
          <p className="text-white/60">
            Live money: <span className="font-semibold text-white">{config.live_enabled ? "On" : "Off"}</span>
          </p>
          <p className="text-white/60">
            Platform fee: <span className="font-semibold text-white">{(Number(config.platform_fee_bps || 0) / 100).toFixed(2)}%</span>
          </p>
          <p className="text-white/60">
            Fee configured: <span className="font-semibold text-white">{config.fee_configured ? "Yes" : "No"}</span>
          </p>
          <p className="text-white/60">
            Terms accepted: <span className="font-semibold text-white">{config.terms_accepted ? "Yes" : "No"}</span>
          </p>
          <p className="text-white/60">
            Connected creators: <span className="font-semibold text-white">{(data?.accounts || []).length}</span>
          </p>
        </div>

        <div className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-sm ${readiness.allowed ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200" : "border-amber-500/30 bg-amber-500/10 text-amber-100"}`}>
          {readiness.allowed ? <CheckCircle2 className="mt-0.5 h-4 w-4" /> : <AlertTriangle className="mt-0.5 h-4 w-4" />}
          <span>
            {readiness.allowed
              ? `Tips can be taken ${readiness.live ? "in live mode" : "in test mode"}.`
              : readiness.message || "Tips are paused."}
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/60">
          <p className="font-semibold text-white/80">Remaining owner action</p>
          <ol className="mt-1 list-decimal space-y-1 pl-4">
            <li>Add the Stripe key (test or live) in Secrets if the key shows as not set.</li>
            <li>
              In Stripe, add a webhook endpoint for events on <strong>your account</strong> at{" "}
              <code className="break-all text-fuchsia-300">{WEBHOOK_URL}</code> with the events{" "}
              <code>checkout.session.completed</code>, <code>payment_intent.succeeded</code>,{" "}
              <code>checkout.session.expired</code>, <code>charge.refunded</code>,{" "}
              <code>charge.dispute.created</code> and <code>charge.dispute.closed</code>, then save its signing
              secret as <code>STRIPE_TIPS_WEBHOOK_SECRET</code>.
            </li>
            <li>
              Add a second endpoint at the same address for events on <strong>connected accounts</strong> with{" "}
              <code>account.updated</code>, and save its signing secret as{" "}
              <code>STRIPE_CONNECT_WEBHOOK_SECRET</code>.
            </li>
            <li>Save the platform fee and accept the tip terms below.</li>
            <li>Run one test tip, then switch live on only when it has confirmed end to end.</li>
          </ol>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 p-4">
        <h2 className="text-lg font-bold">Tip settings</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-white/60">
            Platform fee (%)
            <Input
              value={form.feePercent}
              onChange={(event) => setForm({ ...form, feePercent: event.target.value })}
              className="mt-1 bg-white/5 border-white/10"
              inputMode="decimal"
            />
          </label>
          <label className="text-xs text-white/60">
            Preset amounts ($, comma separated)
            <Input
              value={form.presets}
              onChange={(event) => setForm({ ...form, presets: event.target.value })}
              className="mt-1 bg-white/5 border-white/10"
            />
          </label>
          <label className="text-xs text-white/60">
            Minimum tip ($)
            <Input value={form.min} onChange={(event) => setForm({ ...form, min: event.target.value })} className="mt-1 bg-white/5 border-white/10" />
          </label>
          <label className="text-xs text-white/60">
            Maximum tip ($)
            <Input value={form.max} onChange={(event) => setForm({ ...form, max: event.target.value })} className="mt-1 bg-white/5 border-white/10" />
          </label>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <label className="flex items-start gap-2 text-white/70">
            <input type="checkbox" checked={form.testMode} onChange={(event) => setForm({ ...form, testMode: event.target.checked })} className="mt-1" />
            <span>Allow test-mode tips while the Stripe key is a test key.</span>
          </label>
          <label className="flex items-start gap-2 text-white/70">
            <input
              type="checkbox"
              checked={form.terms}
              onChange={(event) => setForm({ ...form, terms: event.target.checked, liveEnabled: event.target.checked ? form.liveEnabled : false })}
              className="mt-1"
            />
            <span>
              I accept the tip terms: tips support creators directly, are not charitable donations, and no verification
              or badge is ever granted for paying or receiving tips.
            </span>
          </label>
          <label className={`flex items-start gap-2 ${form.terms ? "text-white/70" : "text-white/30"}`}>
            <input
              type="checkbox"
              checked={form.liveEnabled}
              disabled={!form.terms}
              onChange={(event) => setForm({ ...form, liveEnabled: event.target.checked })}
              className="mt-1"
            />
            <span>Enable live money. Only turn this on after one complete test tip has confirmed.</span>
          </label>
        </div>

        <div className="mt-4">
          <Button onClick={save} disabled={saving} className="bg-fuchsia-500 hover:bg-fuchsia-400">
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save tip settings
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 p-4">
        <h2 className="text-lg font-bold">Tip reporting</h2>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          <p className="text-white/60">Tips recorded: <span className="font-semibold text-white">{totals.count || 0}</span></p>
          <p className="text-white/60">Paid: <span className="font-semibold text-white">{totals.paid_count || 0}</span></p>
          <p className="text-white/60">Awaiting confirmation: <span className="font-semibold text-white">{totals.pending_count || 0}</span></p>
          <p className="text-white/60">Gross tips: <span className="font-semibold text-white">{money(totals.paid_gross_cents, currency)}</span></p>
          <p className="text-white/60">Platform fees: <span className="font-semibold text-white">{money(totals.platform_fee_cents, currency)}</span></p>
          <p className="text-white/60">Stripe fees: <span className="font-semibold text-white">{money(totals.stripe_fee_cents, currency)}</span></p>
          <p className="text-white/60">Platform net: <span className="font-semibold text-white">{money(totals.platform_net_cents, currency)}</span></p>
          <p className="text-white/60">Creator net: <span className="font-semibold text-white">{money(totals.creator_net_cents, currency)}</span></p>
          <p className="text-white/60">Refunded / disputed: <span className="font-semibold text-white">{money((totals.refunded_cents || 0) + (totals.disputed_cents || 0), currency)}</span></p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-[10px] uppercase text-white/50">
              <tr>
                <th className="px-3 py-2 text-left">Date</th>
                <th className="px-3 py-2 text-left">Creator</th>
                <th className="px-3 py-2 text-left">Supporter</th>
                <th className="px-3 py-2 text-right">Gross</th>
                <th className="px-3 py-2 text-right">Fee</th>
                <th className="px-3 py-2 text-right">Creator net</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(data?.tips || []).map((tip) => (
                <tr key={tip.id}>
                  <td className="px-3 py-2 text-white/60">{new Date(tip.created_date).toLocaleDateString()}</td>
                  <td className="px-3 py-2 text-fuchsia-300">@{tip.creator_username}</td>
                  <td className="px-3 py-2 text-white/70">{tip.supporter || "Guest"}</td>
                  <td className="px-3 py-2 text-right">{money(tip.amount_cents, tip.currency)}</td>
                  <td className="px-3 py-2 text-right text-white/60">{money(tip.platform_fee_cents, tip.currency)}</td>
                  <td className="px-3 py-2 text-right">{money(tip.creator_net_cents, tip.currency)}</td>
                  <td className="px-3 py-2">
                    <span className="rounded border border-white/10 px-2 py-0.5 text-[10px] uppercase text-white/60">
                      {tip.status.replace(/_/g, " ")} · {tip.mode}
                    </span>
                    {tip.failure_reason && <p className="mt-1 text-[10px] text-rose-300">{tip.failure_reason}</p>}
                    {tip.dispute_status && <p className="mt-1 text-[10px] text-amber-300">dispute: {tip.dispute_status}</p>}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {["paid", "partially_refunded", "disputed"].includes(tip.status) && tip.charge_id ? (
                      <button
                        type="button"
                        onClick={() => refund(tip)}
                        className="inline-flex items-center gap-1 text-[11px] text-white/60 hover:text-fuchsia-300"
                      >
                        <RotateCcw className="h-3 w-3" /> Refund
                      </button>
                    ) : (
                      <span className="text-[11px] text-white/20">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {(data?.tips || []).length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-8 text-center text-white/40">No tips recorded yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 p-4">
        <h2 className="text-lg font-bold">Connected creator accounts</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-[10px] uppercase text-white/50">
              <tr>
                <th className="px-3 py-2 text-left">Stripe account</th>
                <th className="px-3 py-2 text-left">Country</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Charges / payouts</th>
                <th className="px-3 py-2 text-left">Still needed</th>
                <th className="px-3 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(data?.accounts || []).map((account) => (
                <tr key={account.id}>
                  <td className="px-3 py-2 font-mono text-[11px] text-white/60">{account.stripe_account_id}</td>
                  <td className="px-3 py-2 text-white/70">{account.country || "—"}</td>
                  <td className="px-3 py-2">
                    <span className={`rounded border px-2 py-0.5 text-[10px] uppercase ${STATUS_STYLES[account.status] || STATUS_STYLES.not_started}`}>
                      {account.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-white/60">
                    {account.charges_enabled ? "charges" : "no charges"} / {account.payouts_enabled ? "payouts" : "no payouts"}
                  </td>
                  <td className="px-3 py-2 text-[11px] text-white/50">
                    {account.requirements_due?.length ? account.requirements_due.slice(0, 3).join(", ") : "—"}
                    {account.disabled_reason && <span className="block text-rose-300">{account.disabled_reason}</span>}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button type="button" onClick={() => sync(account)} className="inline-flex items-center gap-1 text-[11px] text-white/60 hover:text-fuchsia-300">
                      <RefreshCw className="h-3 w-3" /> Sync
                    </button>
                  </td>
                </tr>
              ))}
              {(data?.accounts || []).length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-white/40">No creator has started Stripe onboarding yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}