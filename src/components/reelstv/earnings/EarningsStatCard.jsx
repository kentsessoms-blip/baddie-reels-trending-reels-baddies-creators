import React from "react";

export default function EarningsStatCard({ icon: Icon, label, value, sub, accent = false }) {
  return (
    <div className={`ce-card${accent ? " ce-card-accent" : ""}`}>
      <p className="ce-stat-label">
        {Icon && <Icon size={13} aria-hidden="true" />} {label}
      </p>
      <p className="ce-stat-value">{value}</p>
      {sub && <p className="ce-stat-sub">{sub}</p>}
    </div>
  );
}