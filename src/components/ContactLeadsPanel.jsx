import React from "react";
import TapContactsWorkspace from "@/components/TapContactsWorkspace";
import LegacyContactLeadsPanel from "@/components/LegacyContactLeadsPanel";
export default function ContactLeadsPanel({profile}) { return <div className="space-y-5"><TapContactsWorkspace key={profile.id} profile={profile}/><details className="rounded-xl border border-white/10 p-3"><summary className="cursor-pointer p-2 font-semibold">Earlier visitor contacts and existing requests</summary><LegacyContactLeadsPanel profile={profile}/></details></div>; }
