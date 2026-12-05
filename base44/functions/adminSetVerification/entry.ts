import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";

// Direct badge grant for an admin who has checked a creator themselves.
// Verification stays an explicit, audited decision: it is never implied by a
// profile existing, and a creator cannot set it on their own record.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user || user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const profileId = String(body?.profile_id || "");
    const verified = body?.verified === true;
    if (!profileId) return Response.json({ error: "profile_id required" }, { status: 400 });

    const profile = await base44.asServiceRole.entities.BaddieProfile.get(profileId)
      .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
    if (!profile) return Response.json({ error: "Profile not found" }, { status: 404 });

    await base44.asServiceRole.entities.BaddieProfile.update(profileId, { verified });

    try {
      await base44.asServiceRole.entities.AdminAuditLog.create({
        action: verified ? "verification_granted" : "verification_revoked",
        target_user_id: profile.created_by_id || "",
        target_email: "",
        details: JSON.stringify({ profile_id: profileId, username: profile.username || "" }),
      });
    } catch (error: any) {
      console.error("verification audit log failed", { message: error?.message });
    }

    return Response.json({ ok: true, verified });
  } catch (error: any) {
    console.error("adminSetVerification failed", { message: error?.message });
    return Response.json({ error: "Unable to update verification" }, { status: 500 });
  }
}