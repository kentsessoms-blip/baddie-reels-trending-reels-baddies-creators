import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Latest video from a creator's connected YouTube channel.
//
// The channel's public upload feed is read (no API key, no scraping of private
// data), cached on ProfileVideo, and re-pulled when the cache is an hour old.
// Only public video details are ever returned.

const STALE_MS = 60 * 60 * 1000;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

function decodeEntities(value: string): string {
  return String(value || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function cleanInput(raw: unknown): string {
  const value = String(raw || '').trim();
  return value.length > 200 ? '' : value;
}

// Accepts an @handle, a bare handle, a youtube.com/@handle or /channel/UC… URL,
// or a bare channel ID.
async function resolveChannelId(input: string): Promise<string> {
  const direct = input.match(/(UC[A-Za-z0-9_-]{22})/);
  if (direct) return direct[1];

  let url = input;
  if (input.startsWith('@')) {
    url = `https://www.youtube.com/${input}`;
  } else if (!/^https?:\/\//i.test(input)) {
    url = /^(www\.)?youtube\.com\//i.test(input)
      ? `https://${input}`
      : `https://www.youtube.com/@${input.replace(/^@/, '')}`;
  }

  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' } });
  if (!res.ok) throw new Error('That channel could not be reached on YouTube.');
  const html = await res.text();
  const match =
    html.match(/"externalId":"(UC[A-Za-z0-9_-]{22})"/) ||
    html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[A-Za-z0-9_-]{22})"/);
  if (!match) throw new Error('That link is not a YouTube channel. Paste your channel URL or @handle.');
  return match[1];
}

async function fetchLatestVideo(channelId: string) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`, {
    headers: { 'User-Agent': UA },
  });
  if (!res.ok) throw new Error('YouTube did not return this channel’s videos.');
  const xml = await res.text();
  const entry = xml.split('<entry>')[1] || '';
  const videoId = (entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
  if (!videoId) throw new Error('That channel has no public videos yet.');
  const title = decodeEntities(
    (entry.match(/<media:title>([^<]*)<\/media:title>/) || entry.match(/<title>([^<]*)<\/title>/) || [])[1] || ''
  );
  const published = (entry.match(/<published>([^<]+)<\/published>/) || [])[1] || null;
  const channelName = decodeEntities((xml.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  return { videoId, title, published, channelName };
}

function videoFields(latest: { videoId: string; title: string; published: string | null; channelName: string }) {
  return {
    video_id: latest.videoId,
    video_url: `https://www.youtube.com/watch?v=${latest.videoId}`,
    title: latest.title,
    thumbnail_url: `https://i.ytimg.com/vi/${latest.videoId}/hqdefault.jpg`,
    published_at: latest.published,
    channel_name: latest.channelName,
    fetched_at: new Date().toISOString(),
    status: 'linked',
    last_error: '',
  };
}

// Re-pulls the feed for an existing row. Returns the updated row, or null when
// the pull failed (the row then carries the error and keeps its old video).
async function pullLatest(base44: any, row: any) {
  try {
    const latest = await fetchLatestVideo(row.channel_id);
    return await base44.asServiceRole.entities.ProfileVideo.update(row.id, videoFields(latest));
  } catch (error: any) {
    await base44.asServiceRole.entities.ProfileVideo.update(row.id, {
      fetched_at: new Date().toISOString(),
      status: 'error',
      last_error: String(error?.message || 'Could not reach YouTube').slice(0, 300),
    });
    return null;
  }
}

function publicVideo(row: any) {
  return {
    provider: row.provider,
    channel_name: row.channel_name || '',
    video_id: row.video_id,
    video_url: row.video_url,
    title: row.title || '',
    thumbnail_url: row.thumbnail_url,
    published_at: row.published_at || null,
    fetched_at: row.fetched_at || null,
  };
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = ['view', 'save', 'refresh', 'remove'].includes(body?.action) ? body.action : 'view';

    // Public: what the profile page shows. Refreshes at most once an hour.
    if (action === 'view') {
      const username = String(body?.username || '').trim();
      if (!username) return Response.json({ video: null });
      const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ username }, '-created_date', 1);
      const profile = profiles[0];
      if (!profile) return Response.json({ video: null });
      const rows = await base44.asServiceRole.entities.ProfileVideo.filter({ profile_id: profile.id }, '-created_date', 1);
      let row = rows[0];
      if (!row) return Response.json({ video: null });
      const stale = !row.fetched_at || Date.now() - new Date(row.fetched_at).getTime() > STALE_MS;
      if (stale && row.channel_id) {
        const pulled = await pullLatest(base44, row);
        if (pulled) row = pulled;
      }
      if (row.status !== 'linked' || !row.video_id) return Response.json({ video: null });
      return Response.json({ video: publicVideo(row) });
    }

    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const profiles = await base44.asServiceRole.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1);
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'Create your Baddie Profile first.' }, { status: 400 });

    const rows = await base44.asServiceRole.entities.ProfileVideo.filter({ profile_id: profile.id }, '-created_date', 1);
    const existing = rows[0];

    if (action === 'remove') {
      if (existing) await base44.asServiceRole.entities.ProfileVideo.delete(existing.id);
      return Response.json({ video: null });
    }

    if (action === 'refresh') {
      if (!existing) return Response.json({ error: 'Connect a channel first.' }, { status: 400 });
      const pulled = await pullLatest(base44, existing);
      if (!pulled) return Response.json({ video: null, error: 'YouTube could not be reached. Your saved video is unchanged.' });
      return Response.json({ video: publicVideo(pulled) });
    }

    // action === 'save'
    const channel = cleanInput(body?.channel);
    if (!channel) return Response.json({ error: 'Paste your YouTube channel link or @handle.' }, { status: 400 });

    let channelId = '';
    let latest: Awaited<ReturnType<typeof fetchLatestVideo>>;
    try {
      channelId = await resolveChannelId(channel);
      latest = await fetchLatestVideo(channelId);
    } catch (error: any) {
      console.error('profile video pull failed', error?.message);
      return Response.json({ error: error?.message || 'That channel could not be read.' }, { status: 400 });
    }

    const payload = {
      profile_id: profile.id,
      owner_id: user.id,
      provider: 'youtube',
      channel_input: channel,
      channel_id: channelId,
      ...videoFields(latest),
    };
    const saved = existing
      ? await base44.asServiceRole.entities.ProfileVideo.update(existing.id, payload)
      : await base44.asServiceRole.entities.ProfileVideo.create(payload);

    return Response.json({ video: publicVideo(saved) });
  } catch (error: any) {
    console.error('manageProfileVideo error', error?.message);
    return Response.json({ error: error?.message || 'Something went wrong.' }, { status: 500 });
  }
}