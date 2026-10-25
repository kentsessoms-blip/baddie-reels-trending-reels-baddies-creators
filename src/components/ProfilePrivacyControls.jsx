import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const MODES = [
  ["public", "Public", "Anyone with your URL, NFC card, or QR code can view."],
  ["private", "Private", "Only approved signed-in viewers can open your page."],
  ["paused", "Pause Profile", "Hide the page without deleting your information."],
];

// Client mirror of base44/shared/profileSchedule.ts. The server decides actual
// access; this only drives the copy beside the dates.
const pad = (value) => String(value).padStart(2, "0");

const asTime = (value) => {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : null;
};

const toLocalInput = (value) => {
  const time = asTime(value);
  if (time === null) return "";
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const toIso = (local) => {
  const time = asTime(local);
  return time === null ? "" : new Date(time).toISOString();
};

const when = (time) => new Date(time).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

function scheduleSummary(form) {
  const goLive = asTime(form.schedule_go_live_at);
  const hide = asTime(form.schedule_hide_at);
  if (goLive !== null && hide !== null && hide <= goLive) return { problem: "Your go-live date must come before your hide date." };
  if (goLive === null && hide === null) return { problem: "Add a go-live date, a hide date, or both." };
  const now = Date.now();
  const ends = hide !== null ? `, then hides on ${when(hide)}` : "";
  if (form.visibility === "private") return { status: `Your profile is set to Private, so it stays private inside this window and hides when the window ends${ends}.` };
  if (goLive !== null && now < goLive) return { status: `Paused until it goes live on ${when(goLive)}${ends}.` };
  if (hide !== null && now >= hide) return { status: `Paused — this window ended on ${when(hide)}.` };
  if (goLive !== null) return { status: `Live now${ends || " with no end date"}.` };
  return { status: `Live now, hides automatically on ${when(hide)}.` };
}

export default function ProfilePrivacyControls({ form, set }) {
  const isPublic = (form.visibility || "public") === "public" && !form.is_private;
  const canIndex = isPublic && !form.is_age_restricted && !form.requires_verified_age;
  const schedule = scheduleSummary({ ...form, visibility: form.visibility || (form.is_private ? "private" : "public") });
  return <div className="space-y-3">
    <Label>Profile visibility</Label>
    <div className="grid sm:grid-cols-3 gap-2">
      {MODES.map(([value, label, description]) => <button type="button" key={value} onClick={() => set("visibility", value)} className={`p-3 rounded-xl border text-left ${form.visibility === value ? "border-fuchsia-400 bg-fuchsia-500/15" : "border-white/10 bg-white/5"}`}>
        <span className="block text-sm font-medium">{label}</span><span className="block mt-1 text-[11px] text-white/45">{description}</span>
      </button>)}
    </div>
    {form.visibility === "private" && <div>
      <Label>Approved viewer emails</Label>
      <Textarea value={(form.approved_emails || []).join(", ")} onChange={(e) => set("approved_emails", e.target.value.split(",").map((v) => v.trim().toLowerCase()).filter(Boolean))} placeholder="friend@example.com, vip@example.com" rows={2} className="bg-white/5 border-white/10 mt-1.5" />
      <p className="mt-1 text-xs text-white/40">Approved viewers must sign in using one of these emails.</p>
    </div>}
    <div className="rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label htmlFor="schedule-visibility">Schedule my profile</Label>
          <p className="mt-1 text-xs text-white/50 leading-relaxed">
            Set the date your profile goes live and the date it hides again. Outside those dates your profile is paused automatically, and it comes back on its own — nothing to remember later.
          </p>
        </div>
        <Switch id="schedule-visibility" checked={!!form.schedule_enabled} onCheckedChange={(v) => set("schedule_enabled", v)} />
      </div>
      {form.schedule_enabled && <div className="mt-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <Label htmlFor="schedule-go-live">Go live</Label>
            <Input id="schedule-go-live" type="datetime-local" value={toLocalInput(form.schedule_go_live_at)} onChange={(e) => set("schedule_go_live_at", toIso(e.target.value))} className="bg-white/5 border-white/10 mt-1.5" />
            <p className="mt-1 text-xs text-white/40">Leave empty to keep your current profile visibility until you hide it.</p>
          </div>
          <div>
            <Label htmlFor="schedule-hide">Hide automatically</Label>
            <Input id="schedule-hide" type="datetime-local" value={toLocalInput(form.schedule_hide_at)} onChange={(e) => set("schedule_hide_at", toIso(e.target.value))} className="bg-white/5 border-white/10 mt-1.5" />
            <p className="mt-1 text-xs text-white/40">Leave empty to stay live once it has gone live.</p>
          </div>
        </div>
        <p className={`text-xs leading-relaxed ${schedule.problem ? "text-amber-300" : "text-white/60"}`}>{schedule.problem || schedule.status}</p>
      </div>}
    </div>
    <div className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
      <div>
        <Label htmlFor="allow-search-indexing">Allow search engines to index my page</Label>
        <p className="mt-1 text-xs text-white/50 leading-relaxed">
          {canIndex
            ? "When on, Google and other search engines may show your public BaddieLink page in search results. You can turn this off anytime."
            : "Only public, non-age-restricted profiles can be indexed. Set your profile to Public and turn off age restrictions to enable this."}
        </p>
      </div>
      <Switch id="allow-search-indexing" checked={!!form.allow_search_indexing && canIndex} disabled={!canIndex} onCheckedChange={(v) => set("allow_search_indexing", v)} />
    </div>
  </div>;
}