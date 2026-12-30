import React from "react";
import { Download } from "lucide-react";

// What the app holds about the member, and the machine-readable export of it.
export default function PrivacyDataPanel({ data }) {
  if (!data) return null;

  const download = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      policy_version: data.policy_version,
      account: data.account,
      summary: data.summary,
      profile: data.profile,
      records: data.records,
      consent: data.consent,
      deletion: data.deletion,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `baddielink-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-white">What we store about you</h2>
        <button
          type="button"
          onClick={download}
          className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[12px] font-bold text-[#0b0b10] hover:bg-white/90"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Download my data
        </button>
      </div>
      <p className="mt-1 text-[13px] leading-snug text-white/60">
        The download is a JSON file containing the records below exactly as they are stored.
      </p>
      <ul className="mt-3 divide-y divide-white/10">
        {data.summary.map((row) => (
          <li key={row.label} className="flex items-start justify-between gap-3 py-2.5">
            <div>
              <p className="text-[13px] font-semibold text-white">{row.label}</p>
              <p className="text-[11px] leading-snug text-white/45">{row.detail}</p>
            </div>
            <span className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-white/70">
              {row.count}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}