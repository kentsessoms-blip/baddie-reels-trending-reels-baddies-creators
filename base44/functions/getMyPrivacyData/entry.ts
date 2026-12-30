import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { asArray, CONSENT_POLICY_VERSION, DELETION_GRACE_DAYS, DELETION_RETENTION_NOTE } from '../../shared/consentPolicy.ts';

// Everything the Privacy Center shows and exports. The member's own records
// only: every query is scoped to the signed-in id on the server.
const COLLECTIONS = [
  ['links', 'BaddieLink', (id: string) => ({ created_by_id: id })],
  ['cards', 'NfcCard', (id: string) => ({ owner_id: id })],
  ['contacts', 'TapContact', (id: string) => ({ owner_id: id })],
  ['products', 'ProfileProduct', (id: string) => ({ owner_id: id })],
  ['mediaKit', 'ProfileMediaKit', (id: string) => ({ owner_id: id })],
  ['portfolio', 'PortfolioItem', (id: string) => ({ owner_id: id })],
  ['bookings', 'Booking', (id: string) => ({ owner_id: id })],
  ['tips', 'CreatorTipPayment', (id: string) => ({ creator_user_id: id })],
];

async function safePage(db: any, entity: string, query: Record<string, unknown>) {
  try {
    const page = await db[entity].filter(query, { sort: '-created_date', limit: 200 });
    return asArray(page);
  } catch (_e) {
    return [];
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e?.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Sign in to open your Privacy Center.' }, { status: 401 });

    const db = base44.asServiceRole.entities;
    const [profiles, consent, deletions] = await Promise.all([
      safePage(db, 'BaddieProfile', { created_by_id: user.id }),
      safePage(db, 'ConsentRecord', { user_id: user.id }),
      safePage(db, 'AccountDeletionRequest', { user_id: user.id }),
    ]);

    const collections: Record<string, any[]> = {};
    await Promise.all(COLLECTIONS.map(async ([key, entity, build]) => {
      collections[key] = await safePage(db, entity, build(user.id));
    }));

    const latest = consent[0] || null;
    const deletion = deletions.find((row: any) => ['awaiting_confirmation', 'scheduled'].includes(row.status)) || deletions[0] || null;

    const summary = [
      { label: 'Account', detail: user.email || '', count: 1 },
      { label: 'Profiles', detail: 'Your BaddieLink page and its settings', count: profiles.length },
      { label: 'Links and reels', detail: 'Every link and reel on your page', count: collections.links.length },
      { label: 'Cards', detail: 'NFC cards assigned to you', count: collections.cards.length },
      { label: 'Visitor messages', detail: 'Messages people sent you', count: collections.contacts.length },
      { label: 'Storefront products', detail: 'Products listed in your shop', count: collections.products.length },
      { label: 'Media kit', detail: 'The figures and offers you wrote', count: collections.mediaKit.length },
      { label: 'Portfolio items', detail: 'Projects on your profile', count: collections.portfolio.length },
      { label: 'Bookings', detail: 'Sessions people booked with you', count: collections.bookings.length },
      { label: 'Tips received', detail: 'Tip records with amounts and status', count: collections.tips.length },
      { label: 'Consent decisions', detail: 'Your full privacy choice history', count: consent.length },
    ];

    return Response.json({
      generated_at: new Date().toISOString(),
      policy_version: CONSENT_POLICY_VERSION,
      account: { id: user.id, email: user.email || '', full_name: user.full_name || '', created_date: user.created_date || '' },
      summary,
      profile: profiles[0] || null,
      records: {
        profiles,
        ...collections,
      },
      consent: {
        current: latest,
        history: consent.map((row: any) => ({
          id: row.id,
          choice: row.choice,
          analytics: !!row.analytics,
          advertising: !!row.advertising,
          page: row.page || '',
          locale: row.locale || '',
          source: row.source || '',
          policy_version: row.policy_version || '',
          created_date: row.created_date || '',
        })),
      },
      deletion: deletion ? {
        status: deletion.status,
        requested_at: deletion.requested_at || deletion.created_date || '',
        confirmed_at: deletion.confirmed_at || '',
        scheduled_for: deletion.scheduled_for || '',
        grace_days: DELETION_GRACE_DAYS,
      } : null,
      retention_note: DELETION_RETENTION_NOTE,
    });
  } catch (error: any) {
    console.error('getMyPrivacyData failed', { message: error?.message });
    if (error?.status === 429) {
      const { headers } = error.originalError?.response ?? error.response ?? error;
      return Response.json({ error: error.message }, { status: 429, headers: { 'Retry-After': headers?.get?.('retry-after') ?? '60' } });
    }
    return Response.json({ error: 'Your privacy data could not be loaded.' }, { status: 500 });
  }
}