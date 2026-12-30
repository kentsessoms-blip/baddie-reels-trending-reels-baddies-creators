import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

import { normalizeMemberLookup, ensureBrandedIdentity } from '../../shared/memberIdentity.ts';
import { locationQuery, locationTags } from '../../shared/memberLocation.ts';
// Live pricing is Free and Premium only. Legacy values (basic/pro/vip) were
// consolidated into premium by the one-time migrateLegacyTiers migration.
const VALID_TIERS = ["free", "premium"];

function asArray(res: any): any[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.items)) return res.items;
  return [];
}

async function writeAudit(base44: any, action: string, targetUserId: string, targetEmail: string, details: any) {
  try {
    await base44.asServiceRole.entities.AdminAuditLog.create({
      action,
      target_user_id: targetUserId,
      target_email: targetEmail || "",
      details: JSON.stringify(details || {})
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}

async function getProfileForUser(base44: any, userId: string) {
  const profiles = asArray(
    await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: userId }, "-created_date", 5)
  );
  return profiles[0] || null;
}

export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const base44 = createClientFromRequest(req);

    const admin = await base44.auth.me().catch(() => null);
    if (admin?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const action = body.action;

    switch (action) {
      case "list": {
        const query = body.query ? String(body.query).trim() : "";
        const limit = typeof body.limit === "number" && body.limit > 0 ? Math.min(body.limit, 500) : 50;

        let userIdsFromUsername: string[] = [];
        if (query) {
          const profiles = asArray(
            await base44.asServiceRole.entities.BaddieProfile.filter(
              { username: { $regex: query, $options: "i" } },
              "-created_date",
              200
            )
          );
          userIdsFromUsername = profiles.map((p: any) => p.created_by_id).filter(Boolean);
        }

        let location;
        try { location = locationQuery(body.location || {}); } catch (error) { return Response.json({ error: error.message }, { status: 400 }); }
        const userQuery: any = { ...location };
        if (body.before && !Number.isNaN(Date.parse(body.before))) userQuery.created_date = { $lt: new Date(body.before).toISOString() };
        if (body.since && !Number.isNaN(Date.parse(body.since))) userQuery.created_date = { ...(userQuery.created_date || {}), $gte: new Date(body.since).toISOString() };
        let users: any[];
        if (query) {
          const orClauses: any[] = [
            { email: { $regex: query, $options: "i" } },
            { full_name: { $regex: query, $options: "i" } }
          ];
          if (userIdsFromUsername.length > 0) {
            orClauses.push({ id: { $in: userIdsFromUsername } });
          }
          users = asArray(
            await base44.asServiceRole.entities.User.filter({ ...userQuery, $or: orClauses }, "-created_date", limit + 1)
          );
        } else {
          users = asArray(
            await base44.asServiceRole.entities.User.filter(userQuery, "-created_date", limit + 1)
          );
        }

        const hasMore = users.length > limit;
        users = users.slice(0, limit);
        const userIds = users.map((u: any) => u.id);
        const profiles = userIds.length > 0
          ? asArray(
              await base44.asServiceRole.entities.BaddieProfile.filter(
                { created_by_id: { $in: userIds } },
                "-created_date",
                userIds.length
              )
            )
          : [];

        const profileByUserId: Record<string, any> = {};
        profiles.forEach((p: any) => {
          if (p.created_by_id) profileByUserId[p.created_by_id] = p;
        });

        // Personal ID numbers, read only: the stable member_number each user was
        // stamped with. Assigning one is done by backfillMemberIdentities.
        const identities = userIds.length > 0
          ? asArray(
              await base44.asServiceRole.entities.MemberIdentity.filter(
                { user_id: { $in: userIds } },
                "-created_date",
                userIds.length
              )
            )
          : [];
        const numberByUserId: Record<string, string> = {};
        identities.forEach((i: any) => { if (i.user_id) numberByUserId[i.user_id] = i.member_number || ""; });

        const result = users.map((u: any) => {
          const p = profileByUserId[u.id] || {};
          return {
            id: u.id,
            member_number: numberByUserId[u.id] || null,
            ...locationTags(u.country_code ? u : p),
            profile_id: p.id || null,
            email: u.email,
            name: u.full_name,
            username: p.username || null,
            tier: p.subscription_plan || "free",
            comped: p.membership_comped === true,
            status: u.status || "active",
            created_date: u.created_date
          };
        });

        return Response.json({ users: result, count: result.length, next_before: hasMore ? users[users.length - 1]?.created_date : null });
      }

      case "lookup_member_id": {
        // Admin-only: find one member by their personal ID number, never by
        // username. Accepts the number with or without its leading M.
        const memberNumber = String(body.member_id || body.member_number || "").trim();
        const key = normalizeMemberLookup(memberNumber);
        if (!key) return Response.json({ found: false, member_number: memberNumber });
        const identities = asArray(await base44.asServiceRole.entities.MemberIdentity.filter({ [key.field]: key.value, organization_id: "baddietap" }, "created_date", 10));
        if (!identities.length) return Response.json({ found: false, member_number: memberNumber });
        if (new Set(identities.map((r) => r.user_id)).size !== 1) return Response.json({ error: "Ambiguous member ID; review records." }, { status: 409 });
        const identity = await ensureBrandedIdentity(base44.asServiceRole, identities[0]);

        const user = await base44.asServiceRole.entities.User.get(identity.user_id).catch(() => null);
        if (!user) return Response.json({ found: false, member_number: memberNumber });

        const profile = await getProfileForUser(base44, identity.user_id);

        return Response.json({
          found: true,
          id: user.id,
          member_id: identity.member_id,
          member_number: identity.member_number,
          email: user.email,
          name: user.full_name,
          role: user.role,
          status: user.status || "active",
          created_date: user.created_date,
          profile_id: profile?.id || null,
          username: profile?.username || null,
          tier: profile?.subscription_plan || "free",
          subscription_status: profile?.subscription_status || null,
          is_pro: profile?.is_pro || false,
          verified: profile?.verified || false,
          ...locationTags(profile || user)
        });
      }

      case "get": {
        const userId = body.user_id;
        if (!userId) return Response.json({ error: "user_id required" }, { status: 400 });

        const user = await base44.asServiceRole.entities.User.get(userId);
        if (!user) return Response.json({ error: "User not found" }, { status: 404 });

        const profile = await getProfileForUser(base44, userId);

        return Response.json({
          id: user.id,
          email: user.email,
          name: user.full_name,
          role: user.role,
          status: user.status || "active",
          created_date: user.created_date,
          contact_email: user.contact_email || "",
          contact_phone: user.contact_phone || "",
          date_of_birth: user.date_of_birth || null,
          username: profile?.username || null,
          tier: profile?.subscription_plan || "free",
          comped: profile?.membership_comped === true,
          subscription_status: profile?.subscription_status || null,
          subscription_interval: profile?.subscription_interval || null,
          profile_id: profile?.id || null,
          is_pro: profile?.is_pro || false,
          verified: profile?.verified || false
        });
      }

      case "set_tier": {
        const userId = body.user_id;
        const tier = body.tier;
        if (!userId) return Response.json({ error: "user_id required" }, { status: 400 });
        if (!tier) return Response.json({ error: "tier required" }, { status: 400 });
        if (!VALID_TIERS.includes(tier)) {
          return Response.json({ error: `Invalid tier. Valid values: ${VALID_TIERS.join(", ")}` }, { status: 400 });
        }

        const profile = await getProfileForUser(base44, userId);
        if (!profile) {
          return Response.json(
            { error: "This member has not set up a profile yet, so there is no membership to change." },
            { status: 409 }
          );
        }

        const previousTier = profile.subscription_plan || "free";
        // Premium is the only paid tier. A comped grant must write the same
        // fields a paid subscription does (active status) and mark
        // membership_comped so billing webhooks never downgrade it. Free clears
        // all of them so no stale entitlement survives the revoke.
        const update = tier === "free"
          ? {
              subscription_plan: "free",
              is_pro: false,
              subscription_status: null,
              subscription_interval: null,
              membership_comped: false,
            }
          : {
              subscription_plan: "premium",
              is_pro: true,
              subscription_status: "active",
              subscription_interval: null,
              membership_comped: true,
            };
        await base44.asServiceRole.entities.BaddieProfile.update(profile.id, update);

        const user = await base44.asServiceRole.entities.User.get(userId).catch(() => null);
        await writeAudit(base44, "set_tier", userId, user?.email || "", {
          from: previousTier,
          to: tier,
          profile_id: profile.id
        });

        return Response.json({ ok: true, user_id: userId, tier, previous_tier: previousTier });
      }

      case "suspend":
      case "unsuspend": {
        const userId = body.user_id;
        if (!userId) return Response.json({ error: "user_id required" }, { status: 400 });

        const newStatus = action === "suspend" ? "suspended" : "active";
        await base44.asServiceRole.entities.User.update(userId, { status: newStatus });

        const user = await base44.asServiceRole.entities.User.get(userId).catch(() => null);
        await writeAudit(base44, action, userId, user?.email || "", { status: newStatus });

        return Response.json({ ok: true, user_id: userId, status: newStatus });
      }

      case "delete": {
        if (body.confirm !== true) {
          return Response.json({ error: "Confirmation required: pass confirm: true to delete a user" }, { status: 400 });
        }
        const userId = body.user_id;
        if (!userId) return Response.json({ error: "user_id required" }, { status: 400 });

        const user = await base44.asServiceRole.entities.User.get(userId).catch(() => null);
        if (!user) return Response.json({ error: "User not found" }, { status: 404 });

        await base44.asServiceRole.entities.User.delete(userId);
        await writeAudit(base44, "delete", userId, user.email || "", { deleted: true });

        return Response.json({ ok: true, user_id: userId, deleted: true });
      }

      case "stats": {
        const users = asArray(
          await base44.asServiceRole.entities.User.filter({}, "-created_date", 10000)
        );
        const total = users.length;
        const active = users.filter((u: any) => (u.status || "active") === "active").length;
        const suspended = users.filter((u: any) => u.status === "suspended").length;

        let perTier: Record<string, number> = {};
        try {
          const agg = await base44.asServiceRole.entities.BaddieProfile.aggregate({
            groupBy: "subscription_plan"
          });
          (agg.rows || []).forEach((r: any) => {
            perTier[r.subscription_plan || "free"] = r.count;
          });
        } catch (_e) {
          const profiles = asArray(
            await base44.asServiceRole.entities.BaddieProfile.filter({}, "-created_date", 10000)
          );
          profiles.forEach((p: any) => {
            const t = p.subscription_plan || "free";
            perTier[t] = (perTier[t] || 0) + 1;
          });
        }

        return Response.json({ total, active, suspended, per_tier: perTier });
      }

      case "save_contact": {
        // Admin-entered recipient details for an existing account. The sign-in
        // email itself stays platform-owned; this stores the contact email and
        // phone an admin captured, never a new account and never an invite.
        const userId = body.user_id;
        if (!userId) return Response.json({ error: "user_id required" }, { status: 400 });

        const contactEmail = String(body.contact_email || "").trim().toLowerCase();
        const contactPhone = String(body.contact_phone || "").trim();
        if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail)) {
          return Response.json({ error: "Enter a valid email address." }, { status: 400 });
        }
        if (contactPhone && !/^[0-9+()\-.\s]{7,25}$/.test(contactPhone)) {
          return Response.json({ error: "Enter a valid phone number." }, { status: 400 });
        }

        const target = await base44.asServiceRole.entities.User.get(userId).catch(() => null);
        if (!target) return Response.json({ error: "User not found" }, { status: 404 });

        await base44.asServiceRole.entities.User.update(userId, { contact_email: contactEmail, contact_phone: contactPhone });
        await writeAudit(base44, "save_contact", userId, target.email || "", { contact_email: contactEmail, contact_phone: contactPhone });

        return Response.json({ ok: true, user_id: userId, contact_email: contactEmail, contact_phone: contactPhone });
      }

      default:
        return Response.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (error: any) {
    return Response.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}