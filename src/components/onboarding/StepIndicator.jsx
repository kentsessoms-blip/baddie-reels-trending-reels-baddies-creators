import React from "react";

export default function StepIndicator({ step }) {
  const steps = ["Claim", "Photo", "Bio", "City", "Links", "Publish"];
  return <div className="mb-7 flex items-center justify-between gap-1">
    {steps.map((label, index) => <div key={label} className="flex flex-1 flex-col items-center gap-2">
      <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-bold ${index <= step ? "bg-fuchsia-500 text-white" : "bg-white/10 text-white/40"}`}>{index + 1}</span>
      <span className={`text-[9px] uppercase tracking-wider ${index === step ? "text-fuchsia-200" : "text-white/35"}`}>{label}</span>
    </div>)}
  </div>;
}