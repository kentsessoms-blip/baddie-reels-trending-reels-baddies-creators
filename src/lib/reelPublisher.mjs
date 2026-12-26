// Cross-post planning rules. Provider publishing is intentionally not enabled.
export const SOCIAL_CHANNELS = [
  { id: 'instagram', label: 'Instagram Reels', initials: 'IG', note: 'Professional account and approved publishing access' },
  { id: 'facebook', label: 'Facebook Reels', initials: 'FB', note: 'Authorized Facebook Page' },
  { id: 'tiktok', label: 'TikTok', initials: 'TT', note: 'Content Posting API approval and creator authorization' },
  { id: 'youtube', label: 'YouTube Shorts', initials: 'YT', note: 'Authorized YouTube channel' },
  { id: 'x', label: 'X', initials: 'X', note: 'Authorized account and usage-based API fees' },
  { id: 'linkedin', label: 'LinkedIn video', initials: 'IN', note: 'Member or Page publishing permission' },
];
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_DRAFTS = 8;
export const MAX_TOTAL_BYTES = 300 * 1024 * 1024;
export const ACCEPT_VIDEO = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm';
export const REEL_PLAN_LIMITS = { pro: 30, elite: 100 };
const ids = new Set(SOCIAL_CHANNELS.map(c=>c.id));
export function validateVideo(file) {
  if (!file || typeof file.size !== 'number' || file.size < 1) return 'Select a video file.';
  if (file.size > MAX_VIDEO_BYTES) return 'Choose a video under 100 MB.';
  const name = String(file.name || '');
  if (!/\.(mp4|mov|webm)$/i.test(name) || (file.type && !['video/mp4','video/quicktime','video/webm','application/octet-stream'].includes(file.type))) return 'Choose an MP4, MOV or WebM video.';
  return '';
}
export function normalizePost(input = {}) {
  const d = input && typeof input === 'object' ? input : {};
  const destinations = [...new Set(Array.isArray(d.destinations) ? d.destinations : [])].filter(id=>ids.has(id));
  const variants = Object.fromEntries(destinations.map(id=>[id, typeof d.variants?.[id]==='string' ? d.variants[id].slice(0,2200) : '']));
  return { title: String(d.title || '').slice(0,100), caption: String(d.caption || '').slice(0,2200),
    destinations, variants, schedule: typeof d.schedule === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(d.schedule) ? d.schedule : '',
    rights: d.rights === true };
}
export function channelCaption(draft, id) {
  const d=normalizePost(draft);
  return d.destinations.includes(id) ? (d.variants[id].trim() || d.caption.trim()) : '';
}
export function toggleChannel(draft,id) {
  const d=normalizePost(draft);
  if(!ids.has(id)) return d;
  return normalizePost({...d,destinations:d.destinations.includes(id)?d.destinations.filter(x=>x!==id):[...d.destinations,id]});
}
export function mediaWarnings({ width, height, duration }={}) {
  const warnings=[];
  if (width>0 && height>0 && Math.abs(width/height-9/16)>.04) warnings.push('A vertical 9:16 export is recommended for short-form video. This tool keeps your original file unchanged.');
  if (duration>180) warnings.push('This clip is longer than three minutes. Check each destination’s current duration limit.');
  return warnings;
}
export function validSchedule(schedule,now=Date.now()) {
  if (!schedule) return true;
  const d = new Date(schedule);
  return Number.isFinite(d.getTime()) && d.getTime()>now;
}
export function postManifest(draft,brand,file,now=Date.now()) {
  const d=normalizePost(draft);
  if (!d.rights || validateVideo(file) || !d.destinations.length) throw new Error('Select an original video, destinations, and confirm publishing rights.');
  if (!validSchedule(d.schedule,now)) throw new Error('Choose a future posting time or clear it.');
  return {version:1, brand, status:'manual_export_only', video_name:file.name, title:d.title.trim(),
    planned_at:d.schedule?new Date(d.schedule).toISOString():null,
    timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,
    channels:d.destinations.map(id=>({id,label:SOCIAL_CHANNELS.find(c=>c.id===id).label,caption:channelCaption(d,id),status:'not_published'}))};
}
export function scopeFor(brand,userId,profileId) {
  if(!userId || !profileId || !['BadBoy','Baddie'].includes(brand)) throw new Error('An owned creator profile is required.');
  return JSON.stringify([brand,String(userId),String(profileId)]);
}
