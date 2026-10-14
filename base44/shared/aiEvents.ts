// Baddie AI — event discovery sources.
//
// Primary source: the read-only public BaddieClubs endpoint
// (default https://baddieclubs.com/api/events, admin-editable). The client is
// written to degrade honestly: if the endpoint is not built yet, unreachable,
// slow or returns an unexpected shape, we fall back to event data that already
// exists inside BaddieLink (Baddest Baddie round windows) and, failing that, we
// say plainly that no event feed is connected. No invented events, ever.

export const EVENTS_TIMEOUT_MS = 6000;

function cleanStr(value: any, max: number): string {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function parseDate(value: any): string {
  if (!value) return '';
  const text = String(value);
  const ms = Date.parse(text);
  if (Number.isFinite(ms)) return new Date(ms).toISOString();
  // numeric epoch seconds
  const n = Number(text);
  if (Number.isFinite(n) && n > 100000) return new Date(n > 1e12 ? n : n * 1000).toISOString();
  return '';
}

function safeUrl(value: any): string {
  const text = cleanStr(value, 500);
  return /^https:\/\//.test(text) ? text : '';
}

// Tolerant of the common field names an events API might use, so the endpoint
// can be built without a matching code change on every rename.
export function normaliseExternalEvent(raw: any) {
  if (!raw || typeof raw !== 'object') return null;
  const title = cleanStr(raw.title ?? raw.name ?? raw.event_name ?? raw.headline, 140);
  if (!title) return null;
  const starts = parseDate(raw.starts_at ?? raw.start ?? raw.start_date ?? raw.startsAt ?? raw.date ?? raw.datetime);
  const city = cleanStr(raw.city ?? raw.venue_city ?? raw.location_city, 80);
  const venue = cleanStr(raw.venue ?? raw.place ?? raw.location ?? raw.address, 120);
  return {
    title,
    city,
    venue,
    starts_at: starts,
    ends_at: parseDate(raw.ends_at ?? raw.end ?? raw.end_date ?? raw.endsAt),
    url: safeUrl(raw.url ?? raw.link ?? raw.ticket_url ?? raw.permalink),
    description: cleanStr(raw.description ?? raw.summary ?? raw.details, 300),
    source: 'baddieclubs',
  };
}

export async function fetchExternalEvents(config: any, opts: { city?: string; limit?: number } = {}) {
  if (config?.events_api_enabled === false) {
    return { available: false, events: [], notice: 'External events feed is switched off in the AI settings.' };
  }
  const url = cleanStr(config?.events_api_url, 300);
  if (!/^https:\/\//.test(url)) {
    return { available: false, events: [], notice: 'No events endpoint is configured yet.' };
  }
  try {
    const res = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(EVENTS_TIMEOUT_MS),
    });
    if (!res.ok) {
      return { available: false, events: [], notice: `The events feed answered with HTTP ${res.status}.` };
    }
    const payload = await res.json().catch(() => null);
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.events)
        ? payload.events
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.items)
            ? payload.items
            : [];
    const events = list.map(normaliseExternalEvent).filter(Boolean);
    if (!events.length) {
      return { available: false, events: [], notice: 'The events feed returned no events.' };
    }
    const limit = Math.min(24, Math.max(1, Number(opts.limit) || 12));
    const needle = cleanStr(opts.city, 60).toLowerCase();
    const matching = needle
      ? events.filter((e: any) => `${e.city} ${e.venue} ${e.title}`.toLowerCase().includes(needle))
      : events;
    return {
      available: true,
      events: (matching.length ? matching : events).slice(0, limit),
      notice: needle && !matching.length ? `No ${opts.city} events in the feed — showing what is on.` : '',
    };
  } catch (_err) {
    return { available: false, events: [], notice: 'The events feed is not reachable right now.' };
  }
}

// BaddieLink's own dated event data: open Baddest Baddie rounds.
export async function fetchInternalEvents(base44: any, opts: { limit?: number } = {}) {
  const page = await base44.asServiceRole.entities.CompetitionRound.filter(
    { status: { $in: ['entry_open', 'voting_open'] } },
    { sort: '-voting_starts_at', limit: 20 },
  ).catch(() => null);
  const events = (page?.items || [])
    .map((round: any) => {
      const entryOpen = round.status === 'entry_open';
      const starts = round.voting_starts_at || round.entry_starts_at || '';
      const ends = round.voting_ends_at || round.entry_ends_at || '';
      const title = cleanStr(round.title, 140) || `${cleanStr(round.city_name, 60) || 'Baddest Baddie'} round`;
      return {
        title,
        city: cleanStr(round.city_name, 80),
        venue: '',
        starts_at: parseDate(starts),
        ends_at: parseDate(ends),
        url: 'https://baddielink.me/baddest-baddie',
        description: entryOpen
          ? 'Entries are open for this Baddest Baddie round.'
          : 'Voting is open for this Baddest Baddie round.',
        source: 'baddielink',
      };
    })
    .filter(Boolean)
    .slice(0, Math.min(20, Number(opts.limit) || 8));
  return {
    available: events.length > 0,
    events,
    notice: events.length ? '' : 'No BaddieLink events are scheduled right now.',
  };
}

export async function loadEvents(base44: any, config: any, opts: { city?: string; limit?: number } = {}) {
  const external = await fetchExternalEvents(config, opts);
  if (external.available) {
    return { ...external, sources: ['baddieclubs'], external_available: true };
  }
  const internal = await fetchInternalEvents(base44, opts);
  if (internal.available) {
    return {
      ...internal,
      sources: ['baddielink'],
      external_available: false,
      notice: external.notice || internal.notice,
    };
  }
  return {
    available: false,
    events: [],
    sources: [],
    external_available: false,
    notice: external.notice || internal.notice,
  };
}

export function eventsForPrompt(events: any[]): string {
  const list = events || [];
  if (!list.length) return 'No event data is available.';
  return list
    .map((e: any, i: number) => {
      const when = e.starts_at ? new Date(e.starts_at).toUTCString() : 'date not given';
      const where = [e.venue, e.city].filter(Boolean).join(', ') || 'location not given';
      return `${i + 1}. ${e.title} — ${when} — ${where}${e.description ? ` — ${e.description}` : ''}`;
    })
    .join('\n');
}