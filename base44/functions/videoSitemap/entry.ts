import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const SITE_URL = 'https://www.baddielink.me';

function escapeXml(value: unknown) {
  return String(value || '').replace(/[<>&'\"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[char] || char));
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const shorts = await base44.asServiceRole.entities.BaddieShort.filter({
      status: 'published',
      visibility: 'public',
      moderation_cleared: true,
      mux_playback_policy: 'public',
      mux_playback_id: { $exists: true },
    }, '-published_at', 1000);

    const entries = shorts.map((short: any) => {
      const title = short.caption || `Baddie Vibes video by ${short.creator_display_name || short.creator_username || 'a creator'}`;
      const description = [short.caption, ...(short.hashtags || [])].filter(Boolean).join(' ').slice(0, 2048) || title;
      const thumbnail = short.cover_url || short.thumbnail_url;
      if (!thumbnail) return '';
      const duration = Math.max(1, Math.round(Number(short.duration) || 1));
      return `  <url>\n    <loc>${SITE_URL}/short/${escapeXml(short.short_code)}</loc>\n    <video:video>\n      <video:thumbnail_loc>${escapeXml(thumbnail)}</video:thumbnail_loc>\n      <video:title>${escapeXml(title.slice(0, 100))}</video:title>\n      <video:description>${escapeXml(description)}</video:description>\n      <video:content_loc>https://stream.mux.com/${escapeXml(short.mux_playback_id)}.m3u8</video:content_loc>\n      <video:duration>${duration}</video:duration>\n      <video:publication_date>${escapeXml(short.published_at || short.created_date)}</video:publication_date>\n    </video:video>\n  </url>`;
    }).filter(Boolean).join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries}\n</urlset>`;
    return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}