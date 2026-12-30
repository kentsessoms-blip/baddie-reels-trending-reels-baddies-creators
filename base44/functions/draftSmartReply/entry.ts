import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Drafts a reply the profile owner can edit and send themselves. The function
// only writes text: nothing is emailed or messaged to the visitor, and the
// draft never invents prices, dates or promises on the creator's behalf.
const trim = (value: any, max: number): string => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const multiline = (value: any, max: number): string => String(value ?? '').trim().slice(0, max);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Sign in to draft a reply.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profileId = trim(body.profile_id, 64);
    const contactId = trim(body.contact_id, 64);
    if (!profileId || !contactId) {
      return Response.json({ error: 'profile_id and contact_id are required.' }, { status: 400 });
    }

    const profile = await base44.asServiceRole.entities.BaddieProfile
      .get(profileId)
      .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
    if (!profile) return Response.json({ error: 'Profile not found.' }, { status: 404 });
    if (profile.created_by_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'Only this profile owner can draft replies.' }, { status: 403 });
    }

    const contact = await base44.asServiceRole.entities.TapContact
      .get(contactId)
      .catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
    if (!contact || contact.profile_id !== profile.id) {
      return Response.json({ error: 'That message was not found on this profile.' }, { status: 404 });
    }
    if (!trim(contact.message, 1)) {
      return Response.json({ error: 'That visitor left no message to reply to.' }, { status: 400 });
    }

    const kitPage = await base44.asServiceRole.entities.ProfileMediaKit.filter({ profile_id: profile.id }, { limit: 1 });
    const kit = (kitPage?.items ?? [])[0] ?? null;

    const context = [
      profile.display_name ? `Creator: ${trim(profile.display_name, 80)} (@${trim(profile.username, 60)})` : '',
      trim(profile.occupation, 100) ? `Occupation: ${trim(profile.occupation, 100)}` : '',
      multiline(profile.bio, 300) ? `Bio: ${multiline(profile.bio, 300)}` : '',
      kit && trim(kit.headline, 120) ? `Media kit headline: ${trim(kit.headline, 120)}` : '',
      kit && trim(kit.rate_note, 200) ? `Rates note: ${trim(kit.rate_note, 200)}` : '',
    ].filter(Boolean).join('\n');

    const prompt = `You are drafting a reply for a creator who runs a link-in-bio profile.

${context}

A visitor sent this through the creator's profile contact form:
Visitor name: ${trim(contact.name, 80) || 'A visitor'}
Message: """${multiline(contact.message, 1000)}"""

Write the reply the creator can send back.
Rules:
- 2 to 4 short sentences, plain text, no subject line, no markdown, no bullet points.
- Warm and direct, like the creator typing quickly but thoughtfully.
- Answer or acknowledge what the visitor actually asked. Ask at most one useful follow-up question.
- Never invent prices, availability, dates, discounts, shipping, sponsorship terms or anything the creator has not said. If the visitor asks for something unknown, say the creator will follow up with the details.
- Do not promise anything on the creator's behalf beyond interest in talking.
- Sign off with the creator's first name only if it reads naturally; otherwise no sign-off.
Return only the reply text.`;

    const draft = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const text = multiline(draft, 1200);
    if (!text) return Response.json({ error: 'No draft came back. Try again.' }, { status: 502 });

    return Response.json({ draft: text });
  } catch (error: any) {
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json(
        { error: error.message },
        { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } },
      );
    }
    return Response.json({ error: error?.message || 'Could not draft a reply.' }, { status: 500 });
  }
}