// Scheduled visibility windows for a public profile.
//
// A creator can give their profile a live window: it goes live on the go-live
// date they chose and hides again on its own once the hide date passes. The
// window is evaluated at read time, so it takes effect at the minute asked for
// with no background job and nothing for the creator to remember.
//
// Kept free of runtime imports so it can be regression-tested in plain Node.
//
// A window can only ever restrict access, with one deliberate exception: a
// profile sitting at its default "paused" state really does go public once its
// own go-live date arrives, because that is what scheduling a launch means. A
// "private" profile is never published by a timer — the approved-viewers rule
// the creator set always wins.
export type ProfileScheduleState = "off" | "awaiting_go_live" | "live" | "ended";

export type ScheduleProblem = "invalid_go_live" | "invalid_hide" | "hide_before_go_live";

const asTime = (value: any): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const time = new Date(String(value)).getTime();
  return Number.isFinite(time) ? time : null;
};

/** The visibility the creator set, ignoring any schedule. */
export function storedProfileVisibility(profile: any): string {
  return profile?.visibility || (profile?.is_private ? "private" : "public");
}

export function profileSchedule(profile: any, now: number = Date.now()): { enabled: boolean; state: ProfileScheduleState; effective_visibility: string } {
  const stored = storedProfileVisibility(profile);
  const goLive = asTime(profile?.schedule_go_live_at);
  const hide = asTime(profile?.schedule_hide_at);
  if (profile?.schedule_enabled !== true || (goLive === null && hide === null)) {
    return { enabled: false, state: "off", effective_visibility: stored };
  }
  const state: ProfileScheduleState =
    goLive !== null && now < goLive ? "awaiting_go_live"
      : hide !== null && now >= hide ? "ended"
        : "live";
  if (stored === "private") return { enabled: true, state, effective_visibility: "private" };
  if (state === "awaiting_go_live" || state === "ended") return { enabled: true, state, effective_visibility: "paused" };
  // Inside the window. The profile is public only once its own go-live date has
  // arrived, so a hide-only window can hide a live profile without ever
  // publishing a paused one.
  const published = goLive !== null && now >= goLive;
  return { enabled: true, state, effective_visibility: published ? "public" : stored };
}

/** The visibility every public read must use. */
export function effectiveProfileVisibility(profile: any, now: number = Date.now()): string {
  return profileSchedule(profile, now).effective_visibility;
}

/** Server-side validation for the two dates: real, and go-live before hide. */
export function scheduleProblem(goLive: any, hide: any): ScheduleProblem | null {
  const from = asTime(goLive);
  const until = asTime(hide);
  if (goLive && from === null) return "invalid_go_live";
  if (hide && until === null) return "invalid_hide";
  if (from !== null && until !== null && until <= from) return "hide_before_go_live";
  return null;
}