import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { ORGANIZATION_ID, asArray } from '../../shared/showcase.ts';

// Provider-aware audience connections.
//
// IMPORTANT — this function never invents a connection or a number. Counts may
// only come from a provider's official API under its terms, fetched with a
// credential this app holds. No provider credential or connector is configured
// for BaddieLink yet, so every provider currently reports
// `provider_not_configured` and no count is stored or displayed. Self-reported
// numbers are never accepted as a metric.

const PROVIDERS = ['instagram', 'tiktok', 'youtube', 'x', 'twitch', 'facebook', 'other'];

// Only these two are treated as metric-bearing today; the rest stay an honest
// unsupported state rather than a fake connector.
const METRIC_PROVIDERS = ['instagram', 'tiktok', 'youtube', 'x', 'twitch', 'facebook'];

// A provider may only publish a count once BOTH are true:
//   1. an authorized credential for that provider is configured as an app secret
//      (Instagram Graph, TikTok, YouTube Data API, X, Twitch, Facebook Graph),
//   2. the refresh path below calls that provider's official API under its terms
//      and is tested end to end.
// Until then the provider is honestly reported as not configured — no fake
// connector, no placeholder count. Add the provider key here only alongside the
// credential and the refresh implementation.
const CONFIGURED_PROVIDERS: string[] = [];

function providerConfigured(provider: string): boolean {
  return CONFIGURED_PROVIDERS.includes(provider);
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = ['list', 'connect', 'refresh', 'disconnect', 'remove'].includes(body?.action) ? body.action : 'list';

    const rows = asArray(await base44.asServiceRole.entities.AudienceConnection.filter({
      organization_id: ORGANIZATION_ID,
      user_id: user.id,
    }, '-updated_date', 50));

    const decorate = (row: any) => ({
      id: row.id,
      provider: row.provider,
      metric_label: row.metric_label || 'followers',
      connection_status: row.connection_status || 'not_connected',
      authorized: row.authorized === true,
      consent_granted: row.consent_granted === true,
      follower_count: row.connection_status === 'connected' && row.authorized === true ? (row.follower_count ?? null) : null,
      fetched_at: row.fetched_at || null,
      last_error: row.last_error || '',
      supported: METRIC_PROVIDERS.includes(row.provider),
      provider_configured: providerConfigured(row.provider),
    });

    if (action === 'list') {
      return Response.json({
        providers: PROVIDERS.map((provider) => ({
          provider,
          supported: METRIC_PROVIDERS.includes(provider),
          provider_configured: providerConfigured(provider),
        })),
        connections: rows.map(decorate),
        note: 'Audience numbers only come from a provider’s official API with your authorization. Nothing is scraped, and typed-in numbers are never accepted.',
      });
    }

    const provider = PROVIDERS.includes(body?.provider) ? body.provider : null;
    if (!provider) return Response.json({ error: 'Unknown provider' }, { status: 400 });

    if (action === 'connect') {
      if (!METRIC_PROVIDERS.includes(provider)) {
        return Response.json({ error: 'That network has no supported audience API yet.', status: 'unsupported' }, { status: 400 });
      }
      if (!providerConfigured(provider)) {
        return Response.json({
          error: 'Provider authorization is not configured for BaddieLink yet, so no connection can be made.',
          status: 'provider_not_configured',
          provider,
        }, { status: 400 });
      }
      const existing = rows.find((row: any) => row.provider === provider);
      const payload = {
        organization_id: ORGANIZATION_ID,
        user_id: user.id,
        profile_id: body?.profile_id ? String(body.profile_id).slice(0, 64) : (existing?.profile_id || ''),
        provider,
        metric_label: provider === 'youtube' ? 'subscribers' : 'followers',
        connection_status: 'pending',
        authorized: false,
        consent_granted: true,
        notes: 'Authorization started; no count is published until the provider approves the connection.',
      };
      const saved = existing
        ? await base44.asServiceRole.entities.AudienceConnection.update(existing.id, payload)
        : await base44.asServiceRole.entities.AudienceConnection.create(payload);
      return Response.json({ connection: decorate(saved) });
    }

    const existing = rows.find((row: any) => row.provider === provider);
    if (!existing) return Response.json({ error: 'Not connected', status: 'not_connected' }, { status: 404 });

    if (action === 'disconnect' || action === 'remove') {
      const saved = await base44.asServiceRole.entities.AudienceConnection.update(existing.id, {
        connection_status: 'not_connected',
        authorized: false,
        consent_granted: false,
        follower_count: null,
        notes: 'Disconnected by the member.',
      });
      return Response.json({ connection: decorate(saved) });
    }

    // action === 'refresh'
    if (existing.authorized !== true || existing.connection_status !== 'connected') {
      return Response.json({
        refreshed: false,
        status: existing.connection_status || 'not_connected',
        note: 'There is no authorized connection to refresh yet, so no number is shown.',
      });
    }
    if (!providerConfigured(provider)) {
      return Response.json({
        refreshed: false,
        status: 'provider_not_configured',
        note: 'The provider credential is not available to this app, so the stored count cannot be re-checked. The existing count keeps its last-updated date.',
      });
    }
    return Response.json({
      refreshed: false,
      status: 'provider_credentials_required',
      note: 'Provider refresh is not implemented for this app yet. No number was changed.',
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}