import React, { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import moment from "moment";

export default function CardTapChart({ taps }) {
  const data = useMemo(() => {
    const days = {};
    const today = moment();
    for (let i = 29; i >= 0; i--) {
      const d = moment(today).subtract(i, "days").format("YYYY-MM-DD");
      days[d] = 0;
    }
    (taps || []).forEach((t) => {
      const d = moment(t.created_date).format("YYYY-MM-DD");
      if (days[d] !== undefined) days[d] += 1;
    });
    return Object.entries(days).map(([date, count]) => ({
      date: moment(date).format("M/D"),
      count,
    }));
  }, [taps]);

  const total = (taps || []).length;

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <p className="text-xs text-white/50">Taps over the last 30 days</p>
        <p className="text-2xl font-black text-fuchsia-300">{total}</p>
      </div>
      <ResponsiveContainer width="100%" height={150}>
        <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} interval={5} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: "rgba(236,72,153,0.08)" }}
            contentStyle={{ background: "#1a1a24", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12, color: "#fff" }}
            labelStyle={{ color: "rgba(255,255,255,0.5)" }}
          />
          <Bar dataKey="count" fill="#ec4899" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}