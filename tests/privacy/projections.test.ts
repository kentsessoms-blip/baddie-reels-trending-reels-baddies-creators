import { describe, it, expect } from "vitest";
import {
  safeProfileProjection, safeLinkProjection, safeLinksProjection, minimalProfileProjection,
} from "../../base44/shared/publicProjections.ts";

const SENTINELS = {
  profile_password: "PWHASH-SENTINEL-9f8e",
  approved_emails: ["approved-sentinel@example.com"],
  stripe_customer_id: "cus_SENTINEL",
  stripe_subscription_id: "sub_SENTINEL",
  subscription_status: "active",
  phone_number: "+15555550123",
};
const fullProfile = {
  id: "p1", username: "zz_test", display_name: "ZZ Test", bio: "private bio", photo_url: "https://x/y.png",
  visibility: "private", created_by_id: "owner-1", ...SENTINELS,
};
const fullLink = {
  id: "l1", profile_id: "p1", label: "VIP", url: "https://secret.example.com/vip", enabled: true,
  access_level: "password", access_password: "LINKPW-SENTINEL", subscriber_emails: ["sub-sentinel@example.com"],
  approved_emails: ["approved-sentinel@example.com"], promo_button_url: "https://secret.example.com/promo",
};

function serialized(v: unknown) { return JSON.stringify(v); }

describe("visitor profile projection", () => {
  it("never contains passwords/hashes, approved viewers, Stripe ids or phone", () => {
    const out = serialized(safeProfileProjection(fullProfile, { source: "plan", plan: "free", premium: false }));
    for (const s of ["PWHASH-SENTINEL", "approved-sentinel", "cus_SENTINEL", "sub_SENTINEL", "+15555550123", "profile_password", "approved_emails", "stripe_"]) {
      expect(out).not.toContain(s);
    }
  });
  it("keeps the permitted display fields", () => {
    const out = safeProfileProjection(fullProfile);
    expect(out.username).toBe("zz_test");
    expect(out.display_name).toBe("ZZ Test");
  });
});

describe("minimal (locked-gate) projection", () => {
  it("reveals identity only: no bio, photo, links, password or contact data", () => {
    const out = serialized(minimalProfileProjection(fullProfile));
    for (const s of ["private bio", "x/y.png", "PWHASH", "approved-sentinel", "cus_", "5555550123"]) {
      expect(out).not.toContain(s);
    }
  });
});

describe("visitor link projection", () => {
  it("strips link password, subscriber emails and approved viewers", () => {
    const out = serialized(safeLinkProjection(fullLink));
    for (const s of ["LINKPW-SENTINEL", "sub-sentinel", "approved-sentinel", "access_password", "subscriber_emails", "approved_emails"]) {
      expect(out).not.toContain(s);
    }
  });
  it("withholds the destination of protected links and marks them locked", () => {
    const out = safeLinkProjection(fullLink);
    expect(out.url).toBeUndefined();
    expect(out.promo_button_url).toBeUndefined();
    expect(out.locked).toBe(true);
    expect(serialized(out)).not.toContain("secret.example.com");
  });
  it("subscriber links are also withheld", () => {
    const out = safeLinkProjection({ ...fullLink, access_level: "subscriber" });
    expect(out.url).toBeUndefined();
    expect(out.locked).toBe(true);
  });
  it("public links keep their url", () => {
    const out = safeLinkProjection({ id: "l2", label: "Site", url: "https://ok.example.com", access_level: "public" });
    expect(out.url).toBe("https://ok.example.com");
    expect(out.locked).toBeUndefined();
  });
  it("list projection applies the same rules to every link", () => {
    const out = serialized(safeLinksProjection([fullLink, { ...fullLink, id: "l3" }]));
    expect(out).not.toContain("secret.example.com");
    expect(out).not.toContain("LINKPW-SENTINEL");
  });
});