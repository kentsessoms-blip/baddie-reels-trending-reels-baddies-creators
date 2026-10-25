import { describe, it, expect } from "vitest";
import { profileSchedule, effectiveProfileVisibility, scheduleProblem } from "../../base44/shared/profileSchedule.ts";
import { decideAccess } from "../../base44/shared/profileAccess.ts";

const NOW = Date.parse("2026-10-25T16:00:00Z");
const window = (extra: Record<string, any> = {}) => ({
  id: "p1",
  created_by_id: "owner-1",
  visibility: "public",
  schedule_enabled: true,
  schedule_go_live_at: "2026-11-01T13:00:00Z",
  schedule_hide_at: "2026-11-30T04:00:00Z",
  ...extra,
});

describe("profileSchedule: no window configured", () => {
  it("1. the stored visibility is untouched", () => {
    expect(effectiveProfileVisibility({ visibility: "public" }, NOW)).toBe("public");
    expect(effectiveProfileVisibility({ visibility: "paused" }, NOW)).toBe("paused");
    expect(effectiveProfileVisibility({ visibility: "private" }, NOW)).toBe("private");
  });
  it("2. an enabled schedule with no dates is off, not a window", () => {
    expect(profileSchedule({ visibility: "paused", schedule_enabled: true }, NOW).state).toBe("off");
    expect(effectiveProfileVisibility({ visibility: "paused", schedule_enabled: true }, NOW)).toBe("paused");
  });
});

describe("profileSchedule: go-live and hide window", () => {
  it("3. before the go-live date the profile is paused", () => {
    expect(effectiveProfileVisibility(window(), NOW)).toBe("paused");
    expect(profileSchedule(window(), NOW).state).toBe("awaiting_go_live");
  });
  it("4. a paused profile really goes live when its go-live date arrives", () => {
    const paused = window({ visibility: "paused" });
    expect(effectiveProfileVisibility(paused, Date.parse("2026-10-31T23:59:59Z"))).toBe("paused");
    expect(effectiveProfileVisibility(paused, Date.parse("2026-11-01T13:00:00Z"))).toBe("public");
    expect(effectiveProfileVisibility(paused, Date.parse("2026-11-15T00:00:00Z"))).toBe("public");
  });
  it("5. it hides again exactly at the hide date", () => {
    expect(effectiveProfileVisibility(window(), Date.parse("2026-11-30T03:59:59Z"))).toBe("public");
    expect(effectiveProfileVisibility(window(), Date.parse("2026-11-30T04:00:00Z"))).toBe("paused");
    expect(profileSchedule(window(), Date.parse("2026-12-05T00:00:00Z")).state).toBe("ended");
  });
  it("6. a private profile is never published by a window", () => {
    const priv = window({ visibility: "private" });
    expect(effectiveProfileVisibility(priv, NOW)).toBe("private");
    expect(effectiveProfileVisibility(priv, Date.parse("2026-11-15T00:00:00Z"))).toBe("private");
  });
  it("7. a hide-only window hides a live profile but never publishes a paused one", () => {
    const hideOnly = (visibility: string) => ({ visibility, schedule_enabled: true, schedule_hide_at: "2026-11-30T04:00:00Z" });
    expect(effectiveProfileVisibility(hideOnly("paused"), NOW)).toBe("paused");
    expect(effectiveProfileVisibility(hideOnly("public"), NOW)).toBe("public");
    expect(effectiveProfileVisibility(hideOnly("public"), Date.parse("2026-12-01T00:00:00Z"))).toBe("paused");
  });
  it("8. a go-live-only window stays live after it opens", () => {
    const goLiveOnly = { visibility: "paused", schedule_enabled: true, schedule_go_live_at: "2026-11-01T13:00:00Z" };
    expect(effectiveProfileVisibility(goLiveOnly, NOW)).toBe("paused");
    expect(effectiveProfileVisibility(goLiveOnly, Date.parse("2027-01-01T00:00:00Z"))).toBe("public");
  });
});

describe("decideAccess: scheduled profile", () => {
  it("9. a visitor gets the paused answer outside the window", () => {
    expect(decideAccess({ profile: window(), viewer: null, grantOk: false })).toBe("paused");
    const ended = window({ schedule_go_live_at: "2025-01-01T00:00:00Z", schedule_hide_at: "2025-02-01T00:00:00Z" });
    expect(decideAccess({ profile: ended, viewer: null, grantOk: false })).toBe("paused");
  });
  it("10. the owner still reaches their own profile while it is hidden", () => {
    expect(decideAccess({ profile: window(), viewer: { id: "owner-1" }, grantOk: false })).toBe("owner");
  });
  it("11. inside the window a public profile opens for a visitor", () => {
    const live = window({ schedule_go_live_at: "2025-01-01T00:00:00Z", schedule_hide_at: "2099-01-01T00:00:00Z" });
    expect(decideAccess({ profile: live, viewer: null, grantOk: false })).toBe("open");
  });
});

describe("scheduleProblem", () => {
  it("12. accepts empty, single and ordered dates", () => {
    expect(scheduleProblem("", "")).toBe(null);
    expect(scheduleProblem("2026-11-01T13:00:00Z", "")).toBe(null);
    expect(scheduleProblem("", "2026-11-30T04:00:00Z")).toBe(null);
    expect(scheduleProblem("2026-11-01T13:00:00Z", "2026-11-30T04:00:00Z")).toBe(null);
  });
  it("13. rejects reversed or equal dates", () => {
    expect(scheduleProblem("2026-11-30T04:00:00Z", "2026-11-01T13:00:00Z")).toBe("hide_before_go_live");
    expect(scheduleProblem("2026-11-30T04:00:00Z", "2026-11-30T04:00:00Z")).toBe("hide_before_go_live");
  });
  it("14. rejects unparseable dates", () => {
    expect(scheduleProblem("not-a-date", "")).toBe("invalid_go_live");
    expect(scheduleProblem("", "nope")).toBe("invalid_hide");
  });
});