import { describe, it, expect } from "vitest";
import {
  PROFILE_TEMPLATES,
  regroupPlan,
  suggestedServices,
  templateLinkOrder,
  linkServiceKey,
} from "../../src/lib/profileTemplates.js";
import { CATEGORY_LABELS, SERVICE_CATALOG } from "../../src/lib/baddieServices.js";

// Fixtures only: these mirror stored BaddieLink rows. No network, no provider
// call and no member record is read or written by any test here.

const link = (id, over: Record<string, any> = {}) => ({
  id,
  category: "social",
  label: id,
  url: "",
  icon: "",
  order: 0,
  ...over,
});

const template = (groups: any[]) => ({ id: "test", label: "Test", style: {}, groups });

const SOCIAL_FIRST = template([
  { category: "social", services: ["instagram", "tiktok"] },
  { category: "money", services: ["cashapp", "venmo"] },
  { category: "contact", services: ["email"] },
]);

// The categories the public profile can draw a section heading for.
const HEADING_CATEGORIES = new Set(Object.keys(CATEGORY_LABELS));

describe("template library", () => {
  it("declares only real categories, distinct within a template", () => {
    for (const item of PROFILE_TEMPLATES) {
      const categories = item.groups.map((group: any) => group.category);
      expect(categories.length).toBeGreaterThan(0);
      expect(new Set(categories).size).toBe(categories.length);
      for (const category of categories) expect(HEADING_CATEGORIES.has(category)).toBe(true);
    }
  });

  it("only suggests services that exist in the catalog", () => {
    const keys = new Set(SERVICE_CATALOG.map((service) => service.key));
    for (const item of PROFILE_TEMPLATES) {
      for (const group of item.groups) {
        for (const service of group.services) expect(keys.has(service)).toBe(true);
      }
    }
  });

  it("only writes theme presets the profile entity accepts", () => {
    const allowed = new Set([
      "baddie", "minimal", "neon", "pastel", "luxury", "card", "sunset", "custom", "verified_baddie",
    ]);
    for (const item of PROFILE_TEMPLATES) {
      expect(allowed.has(item.style.theme_preset)).toBe(true);
      expect(item.style.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
      if (item.style.gradient) expect(item.style.gradient).toMatch(/^(linear|radial)-gradient\(/);
      expect(item.style.link_spacing).toBeGreaterThanOrEqual(4);
      expect(item.style.link_spacing).toBeLessThanOrEqual(24);
      expect(item.style.button_radius ?? 0).toBeLessThanOrEqual(28);
    }
  });

  it("gates exactly the premium looks", () => {
    const premium = PROFILE_TEMPLATES.filter((item) => item.pro).map((item) => item.id);
    expect(premium).toEqual(["neon-nightlife", "luxe-editorial"]);
    for (const item of PROFILE_TEMPLATES) {
      if (item.pro) expect(["neon", "luxury"]).toContain(item.style.theme_preset);
    }
  });
});

describe("linkServiceKey", () => {
  it("reads the service from a stored key or from the URL", () => {
    expect(linkServiceKey(link("a", { icon: "instagram" }))).toBe("instagram");
    expect(linkServiceKey(link("b", { url: "https://cash.app/$baddie" }))).toBe("cashapp");
    expect(linkServiceKey(link("c", { label: "My shop", url: "https://myshop.example.com" }))).toBe(null);
  });
});

describe("regroupPlan", () => {
  it("files links by the service they are, not just their old category", () => {
    const links = [
      link("ig", { url: "https://instagram.com/baddietap", order: 0 }),
      link("cash", { url: "https://cash.app/$baddie", category: "creator", order: 1 }),
    ];
    const plan = regroupPlan(links, SOCIAL_FIRST);
    expect(plan.updates).toEqual([
      { id: "ig", category: "social", order: 0 },
      { id: "cash", category: "money", order: 1 },
    ]);
    expect(plan.sections.map((section: any) => [section.title, section.count])).toEqual([
      ["Social", 1],
      ["Money & Tips", 1],
      ["Contact Me", 0],
    ]);
  });

  it("keeps a link in its own category when the template has that section", () => {
    const links = [link("mail", { category: "contact", label: "Email me" })];
    const plan = regroupPlan(links, SOCIAL_FIRST);
    expect(plan.updates).toEqual([{ id: "mail", category: "contact", order: 0 }]);
  });

  it("sends anything unmatched to the template's last section", () => {
    const links = [link("odd", { category: "beauty", label: "My own page" })];
    const plan = regroupPlan(links, SOCIAL_FIRST);
    expect(plan.updates).toEqual([{ id: "odd", category: "contact", order: 0 }]);
  });

  it("orders sections by the template and keeps the creator's order inside each", () => {
    const links = [
      link("venmo", { url: "https://venmo.com/u/baddie", order: 0 }),
      link("ig2", { url: "https://instagram.com/two", order: 1 }),
      link("cash", { url: "https://cash.app/$baddie", order: 2 }),
      link("ig1", { url: "https://instagram.com/one", order: 3 }),
    ];
    const plan = regroupPlan(links, SOCIAL_FIRST);
    expect(plan.sections.find((section: any) => section.category === "social").count).toBe(2);
    expect(plan.updates.map((update: any) => [update.id, update.category, update.order])).toEqual([
      ["ig2", "social", 0],
      ["ig1", "social", 1],
      ["venmo", "money", 2],
      ["cash", "money", 3],
    ]);
  });

  it("never re-files a promo card or a vibe, and keeps promos after the sections", () => {
    const links = [
      link("ig", { url: "https://instagram.com/baddietap", order: 0 }),
      link("promo", { category: "promo", order: 1, label: "Promo" }),
      link("vibe", { category: "reel", order: 2, label: "Vibe" }),
    ];
    const plan = regroupPlan(links, SOCIAL_FIRST);
    expect(plan.updates).toEqual([
      { id: "ig", category: "social", order: 0 },
      { id: "promo", category: "promo", order: 1 },
    ]);
    expect(plan.total).toBe(1);
    expect(plan.promos).toBe(1);
  });

  it("does nothing without a template that has sections", () => {
    expect(regroupPlan([link("ig")], template([])).updates).toEqual([]);
  });
});

describe("templateLinkOrder", () => {
  it("returns the creator's links in the applied order", () => {
    const links = [
      link("cash", { url: "https://cash.app/$baddie", order: 0 }),
      link("ig", { url: "https://instagram.com/baddietap", order: 1 }),
      link("vibe", { category: "reel", order: 2 }),
    ];
    const ordered = templateLinkOrder(links, SOCIAL_FIRST);
    expect(ordered.map((row: any) => row.id)).toEqual(["ig", "cash"]);
    expect(ordered.map((row: any) => row.category)).toEqual(["social", "money"]);
  });
});

describe("suggestedServices", () => {
  it("suggests only what the creator does not have, with its section", () => {
    const links = [link("ig", { url: "https://instagram.com/baddietap" })];
    const suggested = suggestedServices(SOCIAL_FIRST, links);
    expect(suggested.map((service: any) => service.key)).toEqual(["tiktok", "cashapp", "venmo", "email"]);
    expect(suggested[1].group_title).toBe("Money & Tips");
    expect(suggested.every((service: any) => HEADING_CATEGORIES.has(service.group_category))).toBe(true);
  });
});