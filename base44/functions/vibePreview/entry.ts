import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  isPubliclyShareableReel,
  reelIsPlayable,
  reelPlayback,
} from '../../shared/reels.ts';
import { reelCardHtml } from '../../shared/reelPreview.ts';

// ── The link card for a shared BaddieVibes link ─────────────────────────────
//
// Instagram, TikTok, iMessage, WhatsApp and the other unfurlers read a link's
// title and image out of the HTML the server returns — they never run the app's
// JavaScript — so a vibe's own thumbnail and title can only reach them from a
// server response. This endpoint is that response: it carries the card and then
// opens /vibe/{id}, the real share page.
//
// A crawler has no account, so this endpoint is deliberately public (like the
// share page itself), and it is never told more than the share page shows a
// signed-out visitor: it resolves the stored record, applies the one shared
// visitor gate, and anything else — unlisted, unpublished, members-only, 18+,
// still processing — gets the plain brand card, never the creator's content.

const ID_PATTERN = /^[A-Za-z0-9_-]{6,64}$/;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const url = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const vibeId = String(url.searchParams.get('vibe_id') || url.searchParams.get('v') || body?.vibe_id || '').trim();
    const origin = String(req.headers.get('X-Base44-App-Url') || url.origin || '').replace(/\/+$/, '');
    const sharePage = `${origin}/vibe/${encodeURIComponent(vibeId)}`;
    const sharedUrl = `${origin}${url.pathname}?vibe_id=${encodeURIComponent(vibeId)}`;

    let vibe: any = null;
    if (origin && ID_PATTERN.test(vibeId)) {
      // A malformed id makes the query itself throw, which is just another way
      // of saying this link resolves to nothing.
      let link: any = null;
      try {
        const rows = await base44.asServiceRole.entities.BaddieLink.filter({ id: vibeId }, '-created_date', 1);
        link = rows?.[0] || null;
      } catch {
        link = null;
      }
      if (link) {
        const profile = link.profile_id
          ? (await base44.asServiceRole.entities.BaddieProfile.filter({ id: link.profile_id }, '-created_date', 1))[0] || null
          : null;
        if (isPubliclyShareableReel(link, profile) && reelIsPlayable(link)) {
          vibe = {
            title: link.label || '',
            caption: link.description || '',
            thumbnail: link.reel_thumbnail || null,
            playback: reelPlayback(link),
            creator: { username: profile?.username || null, photo_url: profile?.photo_url || null },
          };
        }
      }
    }

    return new Response(reelCardHtml({ vibe, sharedUrl, sharePage }), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch (error: any) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}