import { describe, it, expect } from "vitest";
import fs from "node:fs";

// Static contract tests for the BaddieVibes creation/media panel.
//
// These encode the layout and theme invariants that broke on mobile: the panel
// portals out of the dark /vibes shell, so its dark theme and its sizing must be
// declared by the panel itself rather than inherited. They read the real source
// and the real stylesheet (no rendering), so they cannot prove anything about
// paint — only that the rules that govern it are correct and stay correct.

const read = (path: string) => fs.readFileSync(path, "utf8");

const css = read("src/components/vibes/feed/VibesFeed.css");
const sheet = read("src/components/vibes/feed/VibesCreateSheet.jsx");
const manager = read("src/components/dashboard/MyReelsManager.jsx");
const editor = read("src/components/reels/ReelEditorForm.jsx");
const audience = read("src/components/vibes/feed/VibeAudienceControl.jsx");
const premiumCard = read("src/components/vibes/feed/VibesPremiumCard.jsx");
const recorder = read("src/components/vibes/VibeRecorder.jsx");
const controls = read("src/components/vibes/VibeRecorderControls.jsx");

const panelFiles: Array<[string, string]> = [
  ["MyReelsManager", manager],
  ["ReelEditorForm", editor],
  ["VibeAudienceControl", audience],
  ["VibeRecorder", recorder],
  ["VibeRecorderControls", controls],
];

/** Declarations of the first rule whose selector matches exactly. */
const block = (source: string, selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = source.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : "";
};

describe("BaddieVibes panel: theme survives the portal", () => {
  it("declares its dark surface with enough specificity to beat Tailwind's utilities", () => {
    // The sheet portals to <body> and Tailwind's `.bg-background` is emitted
    // later in the built stylesheet, so a single-class `.vf-sheet` rule loses and
    // the panel resolved the light :root palette. The doubled class wins on
    // specificity regardless of emit order.
    const base = block(css, ".vf-sheet.vf-sheet");
    expect(base).not.toBe("");
    expect(base).toContain("background:hsl(var(--vibes-feed-panel))");
    expect(base).toContain("color:hsl(var(--vibes-paper))");
  });

  it("keeps no single-class .vf-sheet rule that the sheet's own bg-background would beat", () => {
    expect(css).not.toMatch(/(^|[},]\s*)\.vf-sheet\s*\{/);
  });

  it("carries the dark token scope for every shadcn child inside the portal", () => {
    expect(sheet).toContain('className="vf-sheet vf-create-sheet dark"');
    // Titles must not fall back to text-foreground / text-muted-foreground,
    // which resolve the light palette outside the shell.
    expect(sheet).toContain('<SheetTitle className="text-vibes-paper">');
    expect(sheet).toContain('text-vibes-paper/70');
  });

  it("resolves the panel's own button and meta colours explicitly", () => {
    expect(css).toContain(".vf-create-sheet .bg-fuchsia-500");
    expect(css).toContain(".vf-create-sheet .text-fuchsia-200");
  });
});

describe("BaddieVibes panel: fits the viewport with a reachable Close", () => {
  const create = block(css, ".vf-create-sheet.vf-create-sheet");
  const body = block(css, ".vf-create-body");

  it("sizes in dynamic viewport units and never fixes a height", () => {
    expect(create).toContain("display:flex");
    expect(create).toContain("flex-direction:column");
    expect(create).toContain("max-height:88dvh");
    expect(create).toContain("overflow:hidden");
    // The sheet's own 24px all-round padding must not swallow the safe-area inset.
    expect(create).toContain("padding:0");
  });

  it("scrolls one body with the safe-area inset honoured at its end", () => {
    expect(body).toContain("overflow-y:auto");
    expect(body).toContain("min-height:0");
    expect(body).toContain("env(safe-area-inset-bottom");
  });

  it("keeps the head outside the scroller so Close is never scrolled away or covered", () => {
    expect(sheet.indexOf("vf-create-head")).toBeGreaterThan(-1);
    expect(sheet.indexOf("vf-create-head")).toBeLessThan(sheet.indexOf("vf-create-body"));
    expect(sheet).toMatch(/vf-create-body[\s\S]*MyReelsManager/);
  });

  it("gives the sheet's Close a practical touch target", () => {
    const close = block(css, ".vf-create-sheet.vf-create-sheet > button");
    expect(close).toContain("width:44px");
    expect(close).toContain("height:44px");
    expect(close).toContain("opacity:1");
  });

  it("has no leftover fixed-height empty spacer in the panel states", () => {
    expect(sheet).not.toContain("min-h-48");
  });
});

describe("BaddieVibes panel: media card sizing", () => {
  it("stacks preview over metadata/actions on phones and restores the row from sm up", () => {
    expect(manager).toContain("flex flex-col gap-3 p-3 sm:flex-row");
    expect(manager).toContain("sm:w-16"); // desktop layout preserved
  });

  it("gives the video a capped, centred preview area instead of a narrow strip", () => {
    expect(manager).toContain("max-w-[170px]");
    expect(manager).toContain("mx-auto");
    expect(manager).not.toContain("aspect-[9/16] w-16 shrink-0"); // the collapsing pair
  });

  it("shows the whole frame without cropping or stretching", () => {
    expect(manager).toContain('fittingType="fit"');
    expect(manager).toContain("object-contain");
    expect(manager).not.toContain("object-cover");
    expect(manager).toContain("bg-vibes-black"); // letterbox backdrop
  });

  it("lets metadata and actions shrink instead of overflowing", () => {
    expect(manager).toContain("min-w-0 flex-1");
    expect(manager).toContain("flex-wrap");
  });

  it("fits inside 360 / 390 / 430 CSS-pixel viewports", () => {
    const bodyPadding = Number(block(css, ".vf-create-body").match(/padding:16px (\d+)px/)?.[1]);
    const previewCap = Number(manager.match(/max-w-\[(\d+)px\]/)?.[1]);
    const cardPadding = 12; // p-3
    expect(bodyPadding).toBe(24);
    expect(previewCap).toBe(170);
    for (const width of [360, 390, 430]) {
      expect(bodyPadding * 2 + cardPadding * 2 + previewCap).toBeLessThanOrEqual(width);
    }
    // No fixed pixel width in the panel may exceed the narrowest target width.
    for (const [name, source] of panelFiles) {
      for (const raw of source.matchAll(/w-\[(\d+)px\]/g)) {
        expect(Number(raw[1]), `${name} fixed width ${raw[1]}px`).toBeLessThanOrEqual(320);
      }
    }
  });

  it("still previews recorded video with the full frame visible", () => {
    expect(recorder).toContain("object-contain");
    expect(recorder).toContain("bg-bl-panel");
    expect(recorder).toContain("text-bl-ivory");
  });
});

describe("BaddieVibes panel: legible copy and legible disabled state", () => {
  it("has no copy dim enough to vanish or strain on the panel surface", () => {
    for (const [name, source] of panelFiles) {
      expect(source, `${name} very low-opacity white copy`).not.toMatch(/text-white\/(25|40|45)\b/);
      expect(source, `${name} very low-opacity ivory copy`).not.toMatch(/text-bl-ivory\/(40|50|60)\b/);
      expect(source, `${name} faint placeholder`).not.toMatch(/placeholder:text-bl-ivory\/(40|50)\b/);
    }
    expect(premiumCard).not.toMatch(/text-vibes-paper\/(50|55|60|65)\b/);
  });

  it("keeps metadata, labels and headings readable", () => {
    expect(manager).toContain("text-white/70"); // meta + helper copy
    expect(manager).toContain("text-sm font-semibold text-white");
    expect(editor).toContain("font-semibold text-white/85"); // field labels
  });

  it("keeps disabled actions clearly disabled but still legible", () => {
    expect(manager).toContain("disabled:opacity-60");
    for (const [name, source] of panelFiles) {
      expect(source, `${name} disabled too faint`).not.toMatch(/disabled:opacity-(40|50)\b/);
    }
  });

  it("keeps action touch targets practical", () => {
    expect(manager).toContain("min-h-10 items-center gap-1.5 rounded-full");
    expect(audience).toContain("min-h-10 items-center gap-1.5 rounded-full");
    for (const [name, source] of panelFiles) {
      expect(source, `${name} sub-40px chip`).not.toContain("min-h-[34px]");
    }
  });
});

describe("BaddieVibes panel: no behaviour changed by the layout repair", () => {
  it("keeps the composer entry point, premium gate and creator-profile prerequisite", () => {
    expect(sheet).toContain("reelCall(\"getPremiumEntitlement\"");
    expect(sheet).toContain("<VibesPremiumCard user={user} />");
    expect(sheet).toContain("vibesCreatePath(initialAction)");
    expect(sheet).toContain(
      "<MyReelsManager profile={profile.data} entitlement={access.data} initialAction={initialAction} />"
    );
  });

  it("keeps moderation, publishing, pinning and removal wired to the same calls", () => {
    expect(manager).toContain('"manageReels"');
    expect(manager).toContain('withdrawing ? "unsubmit" : "submit"');
    expect(manager).toContain('reel.reel_pinned ? "unpin" : "pin"');
    expect(manager).toContain('action: "remove"');
    expect(manager).toContain("premium_required");
    expect(manager).toContain("deleteVibeAsset");
  });

  it("keeps uploads and recording on their original pipeline", () => {
    expect(manager).toContain("createVibeUpload");
    expect(manager).toContain("putFileToMux");
    expect(manager).toContain("pollVibeUntilReady");
    expect(manager).toContain("validateVibeVideo");
    expect(manager).toContain("VIBE_ACCEPT");
  });

  it("keeps content images on the shared Image component", () => {
    expect(manager).toContain('from "@/components/ui/image"');
    expect(manager).not.toContain("<img ");
  });
});