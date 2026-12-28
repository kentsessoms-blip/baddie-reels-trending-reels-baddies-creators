export const trimField = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
export const validEmail = email => /^[^\s@?&#\r\n]+@[^\s@?&#\r\n]+\.[^\s@?&#\r\n]+$/.test(email);
export function normalizeContact(input = {}, visitor = false) {
  const name = trimField(input.name, 120);
  const email = trimField(input.email, 254).toLowerCase();
  const phone = trimField(input.phone, 40);
  const company = trimField(input.company, 120);
  const message = trimField(input.message, 1000);
  if (!name || (email && !validEmail(email)) || (phone && !/^[+0-9() .xX-]{3,40}$/.test(phone)) || (!email && !phone) || (visitor && !email)) return null;
  return {name, email, phone, company, message};
}
export function ownerFields(input = {}) {
  const tags = (Array.isArray(input.tags) ? input.tags : String(input.tags || "").split(",")).slice(0, 12).map(x=>trimField(x,32)).filter(Boolean);
  return { notes: trimField(input.notes, 2000), tags: [...new Set(tags)], status: ["new","contacted","qualified","closed"].includes(input.status) ? input.status : "new", followup_date: /^\d{4}-\d{2}-\d{2}$/.test(input.followup_date || "") ? input.followup_date : "" };
}
export function ownsContact(record, profile, user) {
  return Boolean(user?.id && profile?.id && profile.created_by_id === user.id && record?.owner_id === user.id && record?.profile_id === profile.id);
}
export function visitorAllowed(profile, viewer, access, consent) {
  return Boolean(profile?.id && profile.created_by_id && consent === true && profile.show_contact_form !== false && profile.member_status !== "suspended" && !profile.adults_only && !profile.is_age_restricted && !profile.requires_verified_age && access === "open" && viewer?.id !== profile.created_by_id);
}
export function activeRestriction(rows, now = Date.now()) {
  return (rows || []).some(row => row.active !== false && (row.type === "permanent_ban" || (row.type === "temp_suspension" && (!row.expires_at || Date.parse(row.expires_at) > now))));
}
