import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

const BADDIETAP_ADMIN_KEY = "bt_admin_Nq53rT9wYh6cJ2xd";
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

    // Auth verification: accepts hardcoded admin_key OR authenticated admin session
    let isAuthorized = false;
    if (body && body.admin_key === BADDIETAP_ADMIN_KEY) {
      isAuthorized = true;
    } else {
      const user = await base44.auth.me().catch(() => null);
      if (user && user.role === 'admin') {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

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
            await base44.asServiceRole.entities.User.filter({ $or: orClauses }, "-created_date", limit)
          );
        } else {
          users = asArray(
            await base44.asServiceRole.entities.User.filter({}, "-created_date", limit)
          );
        }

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

        const result = users.map((u: any) => {
          const p = profileByUserId[u.id] || {};
          return {
            id: u.id,
            email: u.email,
            name: u.full_name,
            username: p.username || null,
            tier: p.subscription_plan || "free",
            status: u.status || "active",
            created_date: u.created_date
          };
        });

        return Response.json({ users: result, count: result.length });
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
          date_of_birth: user.date_of_birth || null,
          username: profile?.username || null,
          tier: profile?.subscription_plan || "free",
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
        if (!profile) return Response.json({ error: "No BaddieProfile found for this user" }, { status: 404 });

        const previousTier = profile.subscription_plan || "free";
        await base44.asServiceRole.entities.BaddieProfile.update(profile.id, {
          subscription_plan: tier,
          // Premium is the only paid tier, so it must set the entitlement flag
          // that the perk gates read. Free clears it.
          is_pro: tier !== "free"
        });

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

      default:
        return Response.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (error: any) {
    return Response.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}