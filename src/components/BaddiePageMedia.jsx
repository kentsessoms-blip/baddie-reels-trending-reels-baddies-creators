import React from 'react';
import { Image } from '@/components/ui/image';
const httpsUrl = (value) => { try { const url = new URL(value); return url.protocol === 'https:' ? url : null; } catch { return null; } };

// Profile media reorganized into clear, labeled, mobile-friendly sections that
// only render when the creator has corresponding approved content. Reuses the
// existing video_url embed (YouTube/Vimeo), photo gallery, and quick action
// buttons — no new upload system, provider, storage, or privacy rules.
// The Shorts section (ProfileShortsSection) and background video live elsewhere
// and are left untouched; this only restructures how these pieces are presented.
export default function BaddiePageMedia({ profile, theme, dark }) {
  const actions = [['store_url','Shop'],['tip_url','Support / tip'],['music_url','Listen to my music']].filter(([key]) => httpsUrl(profile[key]));
  const video = httpsUrl(profile.video_url);
  const id = video?.hostname.replace(/^www\./,'') === 'youtube.com' ? video.searchParams.get('v') : video?.hostname === 'youtu.be' ? video.pathname.slice(1) : null;
  const embed = id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  const phone = profile.phone_number?.replace(/[^+\d]/g, '');

  const hasEmail = !!(profile.email_button && profile.created_by);
  const hasCall = !!(phone && profile.phone_button);
  const hasText = !!(phone && profile.text_button);
  const hasActions = actions.length > 0 || hasEmail || hasCall || hasText;
  const hasGallery = (profile.gallery || []).length > 0;
  const hasVideo = !!video;

  if (!hasActions && !hasGallery && !hasVideo) return null;

  const labelClass = `text-[11px] uppercase tracking-[0.18em] font-semibold mb-3 ${dark ? "text-white/40" : "text-neutral-400"}`;

  return (
    <div className="space-y-6 mt-8">
      {hasActions && (
        <section aria-label="Shop and contact">
          <h2 className={labelClass}>Shop & Contact</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {actions.map(([key,label]) => <a key={key} href={profile[key]} target="_blank" rel="noopener noreferrer" className="px-4 py-2 rounded-full border text-sm font-semibold" style={{ borderColor: theme, color: theme }}>{label}</a>)}
            {hasEmail && <a href={`mailto:${profile.created_by}`} className="px-4 py-2 rounded-full border text-sm">Email</a>}
            {hasCall && <a href={`tel:${phone}`} className="px-4 py-2 rounded-full border text-sm">Call</a>}
            {hasText && <a href={`sms:${phone}`} className="px-4 py-2 rounded-full border text-sm">Text</a>}
          </div>
        </section>
      )}

      {hasGallery && (
        <section aria-label="Photos">
          <h2 className={labelClass}>Photos</h2>
          <div className="grid grid-cols-2 gap-2">
            {profile.gallery.map((url,i) => <a href={url} target="_blank" rel="noopener noreferrer" key={i} className="aspect-square overflow-hidden rounded-xl"><Image src={url} alt={`${profile.display_name} gallery photo ${i+1}`} className="w-full h-full object-cover" /></a>)}
          </div>
        </section>
      )}

      {hasVideo && (
        <section aria-label="Video">
          <h2 className={labelClass}>Video</h2>
          {embed ? <iframe title={`${profile.display_name} video`} src={embed} allowFullScreen loading="lazy" className="w-full aspect-video rounded-xl" /> : <a href={video.href} target="_blank" rel="noopener noreferrer" className="underline">Watch video</a>}
        </section>
      )}
    </div>
  );
}