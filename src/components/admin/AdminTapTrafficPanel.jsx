import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import moment from "moment";
import { Nfc, QrCode, Loader2 } from "lucide-react";

// Real traffic only: every bar is a CardTap record, split by the source that was
// recorded when the card was used. Nothing here is estimated.
const asArray = (res) => (Array.isArray(res) ? res : res?.items || []);
const DAYS = 30;

const dailyFor = async (source, since) => {
  const res = await base44.entities.CardTap.aggregate({
    query: { source, created_date: { $gte: since } },
    dateBucket: { field: "created_date", unit: "day" },
  });
  const map = new Map();
  (res?.rows || []).forEach((r) => {
    const key = moment(r.created_date).format("YYYY-MM-DD");
    map.set(key, (map.get(key) || 0) + (r.count || 0));
  });
  return map;
};

export default function AdminTapTrafficPanel() {
  const [state, setState] = useState(null);

  useEffect(() => {
    (async () => {
      const since = moment().subtract(DAYS - 1, "days").startOf("day").toISOString();
      const [nfcDaily, qrDaily, allByProfile, nfcByProfile, qrByProfile] = await Promise.all([
        dailyFor("nfc", since).catch(() => new Map()),
        dailyFor("qr", since).catch(() => new Map()),
        base44.entities.CardTap.aggregate({ query: { created_date: { $gte: since } }, groupBy: "profile_id" }).catch(() => ({ rows: [] })),
        base44.entities.CardTap.aggregate({ query: { source: "nfc", created_date: { $gte: since } }, groupBy: "profile_id" }).catch(() => ({ rows: [] })),
        base44.entities.CardTap.aggregate({ query: { source: "qr", created_date: { $gte: since } }, groupBy: "profile_id" }).catch(() => ({ rows: [] })),
      ]);

      const days = [];
      for (let i = DAYS - 1; i >= 0; i--) {
        const key = moment().subtract(i, "days").format("YYYY-MM-DD");
        days.push({
          key,
          label: moment(key).format("M/D"),
          nfc: nfcDaily.get(key) || 0,
          qr: qrDaily.get(key) || 0,
        });
      }

      const toMap = (rows) => new Map((rows || []).filter((r) => r.profile_id).map((r) => [r.profile_id, r.count || 0]));
      const totalMap = toMap(allByProfile.rows);
      const nfcMap = toMap(nfcByProfile.rows);
      const qrMap = toMap(qrByProfile.rows);

      const topIds = [...totalMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id);
      const profiles = topIds.length
        ? asArray(await base44.entities.BaddieProfile.filter({ id: { $in: topIds } }, { limit: 20 }).catch(() => []))
        : [];
      const profileById = new Map(profiles.map((p) => [p.id, p]));

      const topProfiles = topIds.map((id) => {
        const p = profileById.get(id);
        return {
          id,
          username: p?.username || "",
          name: p?.display_name || p?.username || "Unknown profile",
          photo_url: p?.photo_url || "",
          nfc: nfcMap.get(id) || 0,
          qr: qrMap.get(id) || 0,
          total: totalMap.get(id) || 0,
        };
      });

      setState({ days, topProfiles });
    })();
  }, []);

  const totals = useMemo(() => {
    if (!state) return { nfc: 0, qr: 0 };
    return state.days.reduce((acc, d) => ({ nfc: acc.nfc + d.nfc, qr: acc.qr + d.qr }), { nfc: 0, qr: 0 });
  }, [state]);

  if (!state) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;

  return (
    <div className="rounded-2xl border border-white/10 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
        <h2 className="font-semibold text-sm">Tap traffic — last 30 days</h2>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-fuchsia-300"><Nfc className="h-3.5 w-3.5" /> {totals.nfc} NFC taps</span>
          <span className="inline-flex items-center gap-1.5 text-cyan-300"><QrCode className="h-3.5 w-3.5" /> {totals.qr} QR scans</span>
        </div>
      </div>

      <div className="p-4">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={state.days} margin={{ top: 4, right: 4, bottom: 0, left: -22 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} interval={4} tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} tickLine={false} axisLine={false} />
            <Tooltip
              cursor={{ fill: "rgba(236,72,153,0.08)" }}
              contentStyle={{ background: "#1a1a24", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12, color: "#fff" }}
              labelStyle={{ color: "rgba(255,255,255,0.5)" }}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.6)" }} />
            <Bar dataKey="nfc" name="NFC taps" stackId="traffic" fill="#ec4899" radius={[0, 0, 0, 0]} />
            <Bar dataKey="qr" name="QR scans" stackId="traffic" fill="#22d3ee" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        {totals.nfc + totals.qr === 0 && (
          <p className="text-center text-xs text-white/40 -mt-2">No taps or scans recorded in the last 30 days.</p>
        )}
      </div>

      <div className="border-t border-white/5">
        <div className="flex items-center justify-between px-4 py-3 bg-white/[0.02]">
          <h3 className="font-semibold text-sm">Top profiles by traffic</h3>
          <Link to="/admin/card-activity" className="text-xs text-fuchsia-400 hover:underline">Per-card activity</Link>
        </div>
        <div className="divide-y divide-white/5">
          {state.topProfiles.length === 0 && (
            <p className="px-4 py-8 text-center text-white/40 text-sm">No profile traffic recorded yet.</p>
          )}
          {state.topProfiles.map((p, i) => (
            <div key={p.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-4 text-[11px] text-white/30 tabular-nums">{i + 1}</span>
              <div className="w-8 h-8 rounded-full bg-fuchsia-500/20 grid place-items-center text-xs font-bold text-fuchsia-300 shrink-0">
                {p.name?.[0]?.toUpperCase() || "?"}
              </div>
              <div className="min-w-0 flex-1">
                {p.username ? (
                  <Link to={`/profile/${p.username}`} className="text-sm font-medium truncate block hover:text-fuchsia-300">{p.name}</Link>
                ) : (
                  <p className="text-sm font-medium truncate">{p.name}</p>
                )}
                <p className="text-xs text-white/40 truncate">{p.username ? `@${p.username}` : "—"}</p>
              </div>
              <div className="text-right shrink-0 text-[11px] text-white/50 tabular-nums">
                <p>{p.nfc} NFC · {p.qr} QR</p>
                <p className="text-sm font-semibold text-white">{p.total}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}