import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { profileUrl, cardTapUrl } from "@/lib/profileUrl";
import CardTapChart from "@/components/CardTapChart";
import {
  Loader2, QrCode, Plus, Power, PowerOff, RefreshCw, ChevronDown, ChevronUp,
  Nfc, ExternalLink, AlertTriangle, Pencil, Check, X, ShoppingBag
} from "lucide-react";

const STATUS_STYLES = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  disabled: "bg-white/10 text-white/50 border-white/15",
  lost: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  replaced: "bg-sky-500/15 text-sky-300 border-sky-500/30",
};
const STATUS_LABELS = { pending: "Pending", active: "Active", disabled: "Disabled", lost: "Lost", replaced: "Replaced" };

function genCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function CardsManager({ profile, user }) {
  const [cards, setCards] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [tapsByCard, setTapsByCard] = useState({});
  const [loadingTaps, setLoadingTaps] = useState({});
  const [busy, setBusy] = useState(null);
  const [editingNick, setEditingNick] = useState(null);
  const [nick, setNick] = useState("");
  const [profiles, setProfiles] = useState([]);
  const isAdmin = user?.role === "admin";

  const load = async () => {
    try {
      const list = await base44.entities.NfcCard.filter({ owner_id: user.id }, '-created_date', 100);
      setCards(list);
    } catch (e) {
      toast({ title: "Failed to load cards", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    if (user?.id) {
      base44.entities.BaddieProfile.filter({ created_by_id: user.id }).then(setProfiles).catch(() => {});
    }
  }, [user?.id]);

  const loadTaps = async (id) => {
    setLoadingTaps((s) => ({ ...s, [id]: true }));
    try {
      const taps = await base44.entities.CardTap.filter({ card_id: id }, "-created_date", 500);
      setTapsByCard((s) => ({ ...s, [id]: taps }));
    } catch (e) {
      toast({ title: "Failed to load analytics", variant: "destructive" });
    } finally {
      setLoadingTaps((s) => ({ ...s, [id]: false }));
    }
  };

  const toggle = (id) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!tapsByCard[id]) loadTaps(id);
  };

  const update = async (id, action, value, msg) => {
    setBusy(id);
    try {
      await base44.functions.invoke('manageBaddieLink', { card_id: id, action, value });
      await load();
      if (msg) toast({ title: msg });
    } catch (e) {
      toast({ title: e.response?.data?.error || 'Update failed', variant: 'destructive' });
    } finally { setBusy(null); }
  };

  const activate = async (c) => {
    setBusy(c.id);
    try { await base44.functions.invoke('activateNfcCard', { card_code: c.card_code }); await load(); toast({ title: 'BaddieLink activated' }); }
    catch (e) { toast({ title: e.response?.data?.error || 'Activation failed', variant: 'destructive' }); }
    finally { setBusy(null); }
  };
  const disable = (c) => update(c.id, 'disable', null, 'BaddieLink disabled');
  const reenable = (c) => update(c.id, 'enable', null, 'BaddieLink re-enabled');
  const reportLost = (c) => update(c.id, 'lost', null, 'Lost BaddieLink disabled');

  const replace = async (c) => {
    if (!window.confirm('Retire this BaddieLink and create a new blank-tag link? This does not order a physical replacement.')) return;
    setBusy(c.id);
    try { await base44.functions.invoke('manageBaddieLink', { card_id: c.id, action: 'replace' }); await load(); toast({ title: 'Replacement link created. Program a blank tag with its new URL.' }); }
    catch (e) { toast({ title: e.response?.data?.error || 'Replace failed', variant: 'destructive' }); }
    finally { setBusy(null); }
  };

  const issueTestCard = async () => {
    setBusy("new");
    try {
      await base44.functions.invoke('createBlankBaddieLink', {});
      await load();
      toast({ title: "Test card issued — activate it below" });
    } catch (e) {
      toast({ title: "Failed to issue card", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const saveNick = async (c) => {
    await update(c.id, 'rename', nick, 'Nickname saved');
    setEditingNick(null);
  };

  const reassign = (c, pid) => update(c.id, 'reassign', pid, 'BaddieLink reassigned');

  const tapUrl = (c) => cardTapUrl(c.card_code);
  const detach = async (c) => { if (window.confirm('Remove this BaddieLink from your account? It will stop working until an admin issues a new private claim PIN.')) await update(c.id, 'detach', null, 'BaddieLink removed'); };

  const printQr = (c) => {
    const url = tapUrl(c) + '?source=qr';
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=10&data=${encodeURIComponent(url)}`;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>BaddieLink QR — ${c.card_code}</title><style>body{font-family:system-ui,sans-serif;text-align:center;padding:48px;color:#111}img{width:300px;height:300px}h2{font-size:18px;margin:0 0 8px}p{font-size:13px;margin:6px 0;font-family:monospace}</style></head><body><h2>Scan to view my BaddieLink</h2><img src="${qr}" alt="QR code" /><p>${url}</p></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <div className="space-y-6">
      {/* Profile URL + QR */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-fuchsia-600/20 to-purple-700/10 border border-white/10 text-center">
        <h2 className="font-bold text-lg">Your BaddiePage URL</h2>
        <p className="text-white/70 text-sm mt-1">Your public profile link — share it anywhere.</p>
        <div className="mt-4 px-4 py-3 rounded-xl bg-black/40 border border-white/10 font-mono text-sm break-all">
          baddielink.me/{profile?.username}
        </div>
        <a href={`/${profile?.username}`} target="_blank" rel="noreferrer">
          <Button className="mt-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">Open my profile</Button>
        </a>
      </div>

      {/* My NFC Cards */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Nfc className="w-5 h-5 text-fuchsia-400" />
            <h3 className="font-semibold">My BaddieLinks</h3>
          </div>
          {isAdmin && (
            <Button size="sm" variant="outline" onClick={issueTestCard} disabled={busy === "new"}
              className="rounded-full bg-transparent border-white/15 text-white hover:bg-white/10">
              {busy === "new" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Issue test card
            </Button>
          )}
        </div>

        {loading ? (
          <div className="py-10 grid place-items-center"><Loader2 className="w-6 h-6 animate-spin text-fuchsia-400" /></div>
        ) : !cards?.length ? (
          <div className="py-10 text-center">
            <Nfc className="w-10 h-10 text-white/20 mx-auto" />
            <p className="text-white/50 text-sm mt-3">You don't have any Baddie cards yet.</p>
            <Link to="/order">
              <Button className="mt-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">
                <ShoppingBag className="w-4 h-4" /> Order my card
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {cards.map((c) => {
              const open = expanded === c.id;
              const taps = tapsByCard[c.id] || [];
              const topReferrers = taps
                .filter((t) => t.referrer)
                .reduce((acc, t) => { acc[t.referrer] = (acc[t.referrer] || 0) + 1; return acc; }, {});
              const refList = Object.entries(topReferrers).sort((a, b) => b[1] - a[1]).slice(0, 5);
              return (
                <div key={c.id} className="rounded-xl border border-white/10 bg-black/20 overflow-hidden">
                  <div className="p-4 flex flex-wrap items-center gap-3">
                    <div className="flex-1 min-w-[180px]">
                      {editingNick === c.id ? (
                        <div className="flex items-center gap-1.5">
                          <Input value={nick} onChange={(e) => setNick(e.target.value)} autoFocus
                            className="h-7 w-40 bg-white/5 border-white/10 text-sm" />
                          <button onClick={() => saveNick(c)} className="p-1 rounded hover:bg-white/10 text-emerald-400"><Check className="w-3.5 h-3.5" /></button>
                          <button onClick={() => setEditingNick(null)} className="p-1 rounded hover:bg-white/10 text-white/40"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <p className="font-medium">{c.nickname || "Baddie Card"}</p>
                          <button onClick={() => { setEditingNick(c.id); setNick(c.nickname || ""); }}
                            className="p-1 rounded hover:bg-white/10 text-white/30 hover:text-white"><Pencil className="w-3 h-3" /></button>
                        </div>
                      )}
                      <p className="font-mono text-xs text-fuchsia-400 mt-0.5">{c.card_code}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-medium ${STATUS_STYLES[c.status] || ""}`}>
                          {STATUS_LABELS[c.status] || c.status}
                        </span>
                        <span className="text-[10px] text-white/40">{c.tap_count || 0} visits</span>
                        {c.last_tapped && <span className="text-[10px] text-white/30">· last {new Date(c.last_tapped).toLocaleDateString()}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {c.status === "pending" && (
                        <Button size="sm" onClick={() => activate(c)} disabled={busy === c.id}
                          className="h-8 rounded-full bg-emerald-500 hover:bg-emerald-600 text-xs">
                          {busy === c.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Power className="w-3 h-3" />} Activate
                        </Button>
                      )}
                      {c.status === "active" && (
                        <Button size="sm" variant="outline" onClick={() => disable(c)} disabled={busy === c.id}
                          className="h-8 rounded-full bg-transparent border-white/15 text-white hover:bg-white/10 text-xs">
                          <PowerOff className="w-3 h-3" /> Disable
                        </Button>
                      )}
                      {c.status === "disabled" && (
                        <Button size="sm" onClick={() => reenable(c)} disabled={busy === c.id}
                          className="h-8 rounded-full bg-emerald-500 hover:bg-emerald-600 text-xs">
                          <Power className="w-3 h-3" /> Re-enable
                        </Button>
                      )}
                      {(c.status === "active" || c.status === "disabled") && (
                        <Button size="sm" variant="ghost" onClick={() => reportLost(c)} disabled={busy === c.id}
                          className="h-8 rounded-full text-rose-300 hover:bg-rose-500/10 text-xs">
                          <AlertTriangle className="w-3 h-3" /> Lost
                        </Button>
                      )}
                      {(c.status === "lost" || c.status === "active" || c.status === "disabled") && (
                        <Button size="sm" variant="ghost" onClick={() => replace(c)} disabled={busy === c.id}
                          className="h-8 rounded-full text-sky-300 hover:bg-sky-500/10 text-xs">
                          <RefreshCw className="w-3 h-3" /> Replace
                        </Button>
                      )}
                      <button onClick={() => detach(c)} disabled={busy === c.id || c.status === 'lost' || c.status === 'replaced'} className="h-8 px-2.5 rounded-full text-xs text-rose-300 hover:bg-rose-500/10 disabled:opacity-40">Remove</button>
                       <button onClick={() => printQr(c)}
                        className="h-8 px-2.5 rounded-full text-xs text-white/60 hover:bg-white/10 flex items-center gap-1">
                        <QrCode className="w-3.5 h-3.5" /> QR
                      </button>
                      <button onClick={() => toggle(c.id)}
                        className="h-8 px-2.5 rounded-full text-xs text-white/60 hover:bg-white/10 flex items-center gap-1">
                        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />} Analytics
                      </button>
                    </div>
                  </div>

                  {open && (
                    <div className="border-t border-white/10 p-4 bg-black/30 space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          {loadingTaps[c.id] ? (
                            <div className="h-[150px] grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-fuchsia-400" /></div>
                          ) : (
                            <><div className="flex gap-4 text-xs text-white/60 pb-2"><span>NFC taps: {taps.filter(t => t.source !== 'qr').length}</span><span>QR scans: {taps.filter(t => t.source === 'qr').length}</span></div><CardTapChart taps={taps} /></>
                          )}
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs text-white/50 mb-1">NFC tap URL</p>
                            <div className="flex items-center gap-2">
                              <code className="flex-1 text-[11px] text-white/70 bg-black/40 border border-white/10 rounded px-2 py-1.5 break-all">{tapUrl(c)}</code>
                              <a href={tapUrl(c)} target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60"><ExternalLink className="w-3.5 h-3.5" /></a>
                            </div>
                          </div>
                          <div className="grid grid-cols-[1fr_auto] gap-3 items-center">
                            <div>
                              <p className="text-xs text-white/50 mb-1">QR code</p>
                              <div className="p-1.5 rounded-lg bg-white w-fit">
                                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=96x96&data=${encodeURIComponent(tapUrl(c) + '?source=qr')}`} alt="QR" className="w-20 h-20" />
                              </div>
                            </div>
                            <div>
                              <p className="text-xs text-white/50 mb-1">Reassign to profile</p>
                              <select
                                value={c.assigned_profile_id || ""}
                                onChange={(e) => reassign(c, e.target.value)}
                                disabled={profiles.length <= 1}
                                className="bg-white/5 border border-white/10 rounded-lg text-xs px-2 py-1.5 text-white/70 max-w-[160px]"
                              >
                                {profiles.map((p) => <option key={p.id} value={p.id} className="bg-[#1a1a24]">@{p.username}</option>)}
                                {profiles.length === 0 && <option value="">—</option>}
                              </select>
                              {profiles.length <= 1 && <p className="text-[10px] text-white/30 mt-1">Only one profile</p>}
                            </div>
                          </div>
                          {refList.length > 0 && (
                            <div>
                              <p className="text-xs text-white/50 mb-1">Top traffic sources</p>
                              <div className="space-y-1">
                                {refList.map(([ref, n], i) => (
                                  <div key={i} className="flex items-center justify-between text-[11px]">
                                    <span className="text-white/60 truncate max-w-[200px]">{ref.replace(/^https?:\/\//, "").split("/")[0]}</span>
                                    <span className="text-fuchsia-300 font-medium">{n}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order CTA */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
        <h3 className="font-semibold flex items-center gap-2"><ShoppingBag className="w-4 h-4 text-fuchsia-400" /> Order a physical card</h3>
        <p className="text-white/40 text-sm mt-1">Design your card, pay securely, and we ship it pre-programmed to your URL.</p>
        <Link to="/order">
          <Button className="mt-4 rounded-full bg-gradient-to-r from-fuchsia-500 to-pink-500">Order my card</Button>
        </Link>
      </div>
    </div>
  );
}