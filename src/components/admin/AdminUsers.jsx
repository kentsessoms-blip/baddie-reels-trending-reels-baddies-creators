import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

// Live pricing is Free and Premium only.
const TIERS = ["free", "premium"];

export default function AdminUsers() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState(null);
  const [detail, setDetail] = useState(null);
  const [busy, setBusy] = useState(null);
  const [contact, setContact] = useState({ email: "", phone: "" });

  const load = (query) => {
    base44.functions.invoke("adminUserManagement", { action: "list", query, limit: 100 })
      .then((r) => setUsers(r.data.users || []))
      .catch(() => setUsers([]));
  };
  useEffect(() => { load(""); }, []);

  const run = async (fn, label) => {
    setBusy(label);
    try { await fn(); toast({ title: "Done" }); }
    catch (e) { toast({ title: e.response?.data?.error || "Failed", variant: "destructive" }); }
    setBusy(null);
  };

  const setTier = (u, tier) => run(async () => {
    await base44.functions.invoke("adminUserManagement", { action: "set_tier", user_id: u.id, tier });
    load(q);
  }, u.id + tier);

  const toggleSuspend = (u) => run(async () => {
    const action = u.status === "suspended" ? "unsuspend" : "suspend";
    await base44.functions.invoke("adminUserManagement", { action, user_id: u.id });
    load(q);
  }, u.id + "suspend");

  const view = async (u) => {
    const r = await base44.functions.invoke("adminUserManagement", { action: "get", user_id: u.id });
    setDetail(r.data);
    setContact({ email: r.data?.contact_email || "", phone: r.data?.contact_phone || "" });
  };

  // Recipient details an admin captured for this account. Saving never creates a
  // user and never sends an invite: it only stores what the admin typed.
  const saveContact = () => run(async () => {
    await base44.functions.invoke("adminUserManagement", {
      action: "save_contact",
      user_id: detail.id,
      contact_email: contact.email,
      contact_phone: contact.phone,
    });
  }, "contact");

  return (
    <div>
      <div className="relative max-w-sm mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load(q)}
          placeholder="Search name, email, username" className="pl-9 bg-white/5 border-white/10" />
      </div>
      {users === null ? <Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /> : (
        <div className="rounded-2xl border border-white/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/50 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">User</th>
                <th className="text-left px-4 py-3 font-medium">Username</th>
                <th className="text-left px-4 py-3 font-medium">Tier</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Joined</th>
                <th className="text-right px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3"><p className="font-medium">{u.name || "—"}</p><p className="text-xs text-white/40">{u.email}</p></td>
                  <td className="px-4 py-3 text-fuchsia-400">{u.username ? `@${u.username}` : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <select value={u.tier} onChange={(e) => setTier(u, e.target.value)} disabled={!!busy}
                        className="bg-white/5 border border-white/10 rounded px-2 py-1 text-xs">
                        {TIERS.map((t) => <option key={t} value={t} className="bg-[#1a1a24]">{t}</option>)}
                      </select>
                      {u.comped && u.tier !== "free" && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-semibold">Comped</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-[11px] ${u.status === "suspended" ? "bg-red-500/20 text-red-300" : "bg-emerald-500/20 text-emerald-300"}`}>{u.status || "active"}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-white/50">{u.created_date ? new Date(u.created_date).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => view(u)} className="text-xs text-white/60 hover:text-white mr-3">View</button>
                    <button onClick={() => toggleSuspend(u)} disabled={busy === u.id + "suspend"}
                      className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50">{u.status === "suspended" ? "Unsuspend" : "Suspend"}</button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-white/40">No users found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      {detail && (
        <div className="fixed inset-0 bg-black/60 grid place-items-center z-50 p-4" onClick={() => setDetail(null)}>
          <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-lg">{detail.name || detail.email}</h3>
            <dl className="mt-3 space-y-1 text-sm text-white/70">
              <div className="flex justify-between"><dt>Email</dt><dd>{detail.email}</dd></div>
              <div className="flex justify-between"><dt>Role</dt><dd>{detail.role}</dd></div>
              <div className="flex justify-between"><dt>Username</dt><dd>{detail.username ? `@${detail.username}` : "—"}</dd></div>
              <div className="flex justify-between"><dt>Tier</dt><dd>{detail.tier}{detail.comped && detail.tier !== "free" ? " · comped" : ""}</dd></div>
              <div className="flex justify-between"><dt>Subscription status</dt><dd>{detail.subscription_status || "—"}</dd></div>
              <div className="flex justify-between"><dt>Verified</dt><dd>{detail.verified ? "Yes" : "No"}</dd></div>
              <div className="flex justify-between"><dt>Profile ID</dt><dd className="font-mono text-xs">{detail.profile_id || "—"}</dd></div>
            </dl>
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-white/40">Recipient contact details</p>
              <Input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })}
                placeholder="member@email.com" className="bg-white/5 border-white/10" />
              <Input type="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                placeholder="+1 305 555 0134" className="bg-white/5 border-white/10" />
              <button onClick={saveContact} disabled={busy === "contact"}
                className="text-xs px-3 py-1.5 rounded-lg bg-fuchsia-500 text-white disabled:opacity-50">
                {busy === "contact" ? "Saving…" : "Save contact details"}
              </button>
            </div>
            <button onClick={() => setDetail(null)} className="mt-5 text-sm text-fuchsia-400">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}