import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const schema = (name: string) => JSON.parse(read(`base44/entities/${name}.jsonc`));

// A read rule is "owner/admin only" when every branch is created_by_id==user or role admin.
function branches(rule: any): any[] { return rule?.$or ? rule.$or : [rule]; }
function isOwnerOrAdminBranch(b: any): boolean {
  const keys = Object.keys(b || {});
  if (keys.length !== 1) return false;
  if (keys[0] === "created_by_id") return b.created_by_id === "{{user.id}}";
  if (keys[0] === "user_condition") return b.user_condition?.role === "admin";
  return false;
}

describe("direct entity reads (BaddieProfile / BaddieLink RLS)", () => {
  for (const name of ["BaddieProfile", "BaddieLink"]) {
    it(`${name}: read is owner/admin only (no public, approved-email or visibility branch)`, () => {
      const rule = schema(name).rls.read;
      expect(rule).toBeTruthy();
      const bs = branches(rule);
      expect(bs.length).toBeGreaterThan(0);
      for (const b of bs) expect(isOwnerOrAdminBranch(b)).toBe(true);
      expect(JSON.stringify(rule)).not.toContain("visibility");
      expect(JSON.stringify(rule)).not.toContain("approved_emails");
    });
  }
  it("BaddieProfile: only admins may update directly (writes go through saveProfile)", () => {
    expect(schema("BaddieProfile").rls.update).toEqual({ user_condition: { role: "admin" } });
  });
  it("BaddieLink: create/update/delete are owner or admin scoped", () => {
    const rls = schema("BaddieLink").rls;
    expect(rls.create).toEqual({ created_by_id: "{{user.id}}" });
    for (const op of ["update", "delete"]) for (const b of branches(rls[op])) expect(isOwnerOrAdminBranch(b)).toBe(true);
  });
  it("ProfileAccessKey: admin only, and the signing secret is unreadable to app users", () => {
    const s = schema("ProfileAccessKey");
    for (const op of ["read", "create", "update", "delete"]) expect(s.rls[op]).toEqual({ user_condition: { role: "admin" } });
    expect(s.properties.secret.rls).toEqual({ read: false, write: false });
  });
});

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(jsx?|tsx?)$/.test(f)) out.push(p);
  }
  return out;
}

describe("browser code must not compare or expose secrets", () => {
  const profilePage = read("src/pages/BaddieProfile.jsx");
  it("profile page has no browser-side password comparison or dead gate", () => {
    expect(profilePage).not.toMatch(/===\s*profile\.profile_password/);
    expect(profilePage).not.toMatch(/===\s*link\.access_password/);
    expect(profilePage).not.toMatch(/\.subscriber_emails/);
    expect(profilePage).not.toContain("pwInput");
    expect(profilePage).not.toContain("if (false");
    expect(profilePage).toContain("unlockProtectedLink");
  });
  it("PrivateGate verifies on the server and stores only the signed grant", () => {
    const gate = read("src/components/PrivateGate.jsx");
    expect(gate).toContain("verifyProfileAccess");
    expect(gate).not.toMatch(/===\s*profile\.profile_password/);
  });
  it("no frontend file compares against a stored password field", () => {
    for (const f of walk(join(process.cwd(), "src"))) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/[=!]==?\s*(profile\.profile_password|link\.access_password)/);
    }
  });
});

describe("backend wiring", () => {
  it("getPublicProfile uses the shared decision + grant verification and never returns profile_password to the owner view", () => {
    const src = read("base44/functions/getPublicProfile/entry.ts");
    expect(src).toContain("decideAccess");
    expect(src).toContain("verifyGrant");
    expect(src).toMatch(/profile_password:\s*_omit/);
  });
  it("verifyProfileAccess issues grants only after a server-verified password or approval, with no ownership flag", () => {
    const src = read("base44/functions/verifyProfileAccess/entry.ts");
    expect(src).toContain("issueGrant");
    expect(src).not.toContain("owner: true");
    expect(src).not.toMatch(/Response\.json\(\{[^}]*profile_password/);
  });
  it("unlockProtectedLink binds the link to the requested profile", () => {
    const src = read("base44/functions/unlockProtectedLink/entry.ts");
    expect(src).toContain("link.profile_id !== profile.id");
    expect(src).toContain("checkLinkUnlock");
  });
  it("no backend function reads other members' profiles with the user-scoped client", () => {
    const dir = join(process.cwd(), "base44/functions");
    for (const fn of readdirSync(dir)) {
      const p = join(dir, fn, "entry.ts");
      let src = "";
      try { src = readFileSync(p, "utf8"); } catch { continue; }
      const userScoped = src.match(/base44\.entities\.(BaddieProfile|BaddieLink)\.filter\(([^)]*)\)/g) || [];
      for (const call of userScoped) {
        // every user-scoped profile/link read must be restricted to the caller or an admin listing
        expect(call.includes("created_by_id") || fn === "listAdminProfiles", `${fn}: ${call}`).toBe(true);
      }
    }
  });
});