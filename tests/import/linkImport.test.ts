import { describe, expect, it } from "vitest";
import { MAX_IMPORT_ROWS, buildImport, importRecords, labelFromUrl, normalizeUrl, parseImportText } from "@/lib/linkImport";

describe("normalizeUrl", () => {
  it("keeps links that already have a scheme", () => {
    expect(normalizeUrl("https://instagram.com/baddie")).toBe("https://instagram.com/baddie");
    expect(normalizeUrl("mailto:hi@mysite.com")).toBe("mailto:hi@mysite.com");
    expect(normalizeUrl("tel:+15551234567")).toBe("tel:+15551234567");
  });

  it("adds https to a bare domain", () => {
    expect(normalizeUrl("mysite.com/shop")).toBe("https://mysite.com/shop");
    expect(normalizeUrl("www.mysite.com")).toBe("https://www.mysite.com");
  });

  it("turns a bare email or phone number into a contact link", () => {
    expect(normalizeUrl("Hello@MySite.com")).toBe("mailto:hello@mysite.com");
    expect(normalizeUrl("+1 (555) 123-4567")).toBe("tel:+15551234567");
  });

  it("ignores text that is not a link", () => {
    expect(normalizeUrl("Linktree")).toBeNull();
    expect(normalizeUrl("123")).toBeNull();
    expect(normalizeUrl("")).toBeNull();
    expect(normalizeUrl(null)).toBeNull();
  });

  it("cleans prose punctuation around a link", () => {
    expect(normalizeUrl("(https://tiktok.com/@baddie),")).toBe("https://tiktok.com/@baddie");
    expect(normalizeUrl('"https://tiktok.com/@baddie"')).toBe("https://tiktok.com/@baddie");
  });

  it("keeps a bracket that belongs to the link", () => {
    expect(normalizeUrl("https://en.wikipedia.org/wiki/Cheese_(food)")).toBe("https://en.wikipedia.org/wiki/Cheese_(food)");
  });
});

describe("labelFromUrl", () => {
  it("uses the platform name for known services", () => {
    expect(labelFromUrl("https://instagram.com/baddie")).toBe("Instagram");
    expect(labelFromUrl("https://cash.app/$baddie")).toBe("Cash App");
  });

  it("falls back to the site name", () => {
    expect(labelFromUrl("https://www.myshop.com/products/1")).toBe("myshop.com");
  });
});

describe("parseImportText", () => {
  it("reads one link per line", () => {
    const { rows, skipped } = parseImportText("https://instagram.com/baddie\n\nhttps://tiktok.com/@baddie");
    expect(rows).toEqual([
      { label: "", url: "https://instagram.com/baddie" },
      { label: "", url: "https://tiktok.com/@baddie" },
    ]);
    expect(skipped).toBe(0);
  });

  it("reads label-first and url-first pairs", () => {
    const labelFirst = parseImportText("My shop, https://myshop.com");
    expect(labelFirst.rows[0]).toEqual({ label: "My shop", url: "https://myshop.com" });

    const urlFirst = parseImportText("https://myshop.com\tMy shop");
    expect(urlFirst.rows[0]).toEqual({ label: "My shop", url: "https://myshop.com" });
  });

  it("reads a spreadsheet range and markdown links, and strips bullets", () => {
    const { rows } = parseImportText("Title\tURL\n- [Book me](https://booksy.com/en-us/1)\n1. https://venmo.com/u/baddie");
    expect(rows).toEqual([
      { label: "Book me", url: "https://booksy.com/en-us/1" },
      { label: "", url: "https://venmo.com/u/baddie" },
    ]);
  });

  it("reads a JSON export", () => {
    const { rows } = parseImportText(JSON.stringify({ links: [{ title: "Instagram", url: "https://instagram.com/baddie" }, { label: "Shop", href: "myshop.com" }] }));
    expect(rows).toEqual([
      { label: "Instagram", url: "https://instagram.com/baddie" },
      { label: "Shop", url: "myshop.com" },
    ]);
  });

  it("reads a plain JSON label map", () => {
    const { rows } = parseImportText(JSON.stringify({ Instagram: "https://instagram.com/baddie" }));
    expect(rows).toEqual([{ label: "Instagram", url: "https://instagram.com/baddie" }]);
  });

  it("counts the lines it could not read", () => {
    const { rows, skipped } = parseImportText("https://instagram.com/baddie\nthis is not a link\nAnother note");
    expect(rows).toHaveLength(1);
    expect(skipped).toBe(2);
  });

  it("returns nothing for empty input", () => {
    expect(parseImportText("")).toEqual({ rows: [], skipped: 0 });
  });
});

describe("buildImport", () => {
  const existing = [{ url: "https://instagram.com/baddie" }];

  it("detects the platform, icon and section for each link", () => {
    const { rows } = buildImport("https://cash.app/$baddie\nhttps://myshop.com", []);
    expect(rows[0]).toMatchObject({ label: "Cash App", icon: "$", category: "money", service: "cashapp" });
    expect(rows[1]).toMatchObject({ label: "myshop.com", icon: "", category: "social", service: null });
  });

  it("skips links already on the page and repeats inside the paste", () => {
    const { rows, duplicates } = buildImport("https://instagram.com/baddie\nhttps://instagram.com/baddie\nhttps://tiktok.com/@baddie", existing);
    expect(rows.map((row) => row.url)).toEqual(["https://tiktok.com/@baddie"]);
    expect(duplicates).toBe(2);
  });

  it("lifts a leading emoji out of the label", () => {
    const { rows } = buildImport("🔥 My favorites, https://myshop.com", []);
    expect(rows[0]).toMatchObject({ label: "My favorites", icon: "🔥" });
  });

  it("caps one import and reports the rest", () => {
    const text = Array.from({ length: MAX_IMPORT_ROWS + 4 }, (_, index) => `https://mysite${index}.com`).join("\n");
    const { rows, over } = buildImport(text, []);
    expect(rows).toHaveLength(MAX_IMPORT_ROWS);
    expect(over).toBe(4);
  });
});

describe("importRecords", () => {
  const profile = { id: "p1", visibility: "public", approved_emails: ["fan@example.com"] };

  it("builds profile-owned link records in order", () => {
    const { rows } = buildImport("Instagram, https://instagram.com/baddie\nhttps://venmo.com/u/baddie", []);
    const records = importRecords(rows, profile, 5);
    expect(records).toHaveLength(2);
    expect(records[0]).toMatchObject({
      profile_id: "p1",
      profile_visibility: "public",
      approved_emails: ["fan@example.com"],
      category: "social",
      label: "Instagram",
      url: "https://instagram.com/baddie",
      enabled: true,
      access_level: "public",
      order: 5,
    });
    expect(records[1]).toMatchObject({ category: "money", order: 6 });
  });

  it("falls back to the profile's privacy settings", () => {
    const records = importRecords([{ label: "Home", url: "https://mysite.com", category: "profile", icon: "" }], { id: "p2", is_private: true, is_age_restricted: true });
    expect(records[0]).toMatchObject({ profile_visibility: "private", profile_is_age_restricted: true, order: 0 });
  });
});