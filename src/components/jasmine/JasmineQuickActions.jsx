import React from "react";

const ACTIONS = ["What's happening tonight?", "Happy hour near me", "Weekend events", "Weather tonight", "Plan my night", "Improve my BaddieLink"];

export default function JasmineQuickActions({ onChoose }) {
  return <div className="flex flex-wrap gap-2">{ACTIONS.map((action) => <button key={action} type="button" onClick={() => onChoose(action)} className="rounded-full border border-bl-pink/30 px-3 py-2 text-xs font-semibold text-bl-ivory hover:bg-bl-pink/10">{action}</button>)}</div>;
}