import React from "react";
import { MOCKS } from "@/components/home/ProfileShowcaseMocks";

export default function ProfileShowcaseVisual({ tab }) {
  const Mock = MOCKS[tab.key];
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-bl-ivory/10 bg-bl-panel p-6 sm:p-10 lg:min-h-[560px]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-bl-violet/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-bl-pink/10 blur-3xl" />
      <div className="relative flex items-center justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-bl-ivory/55">Design preview</p>
        <p className="truncate rounded-full bg-bl-ivory/[0.06] px-3 py-1 text-xs text-bl-ivory/65">baddielink.me/yourname</p>
      </div>
      <h3 className="relative mt-6 text-2xl font-bold tracking-tight sm:text-3xl">{tab.heading}</h3>
      <div key={tab.key} className="bc-fade relative mx-auto mt-8 max-w-md">
        <Mock />
      </div>
    </div>
  );
}