import { CircleHelp, Download, Film, Home, IdCard, Link2, MessagesSquare, Nfc, Play, Settings, ShieldCheck, Sparkles, User, UsersRound } from 'lucide-react';

const signInFor = (path) => `/login?returnTo=${encodeURIComponent(path)}`;
const row = (label, to, icon, note, aliases = []) => ({ label, to, icon, note, aliases });

export function getBaddieNavigation(user, handle) {
  const account = (path) => user ? path : signInFor(path);
  const profile = handle ? `/profile/${encodeURIComponent(handle)}` : '';
  return [
    { label: 'Explore', items: [
      row('Home', '/', Home, '', ['/home', '/baddie-id']),
      row('BaddieReels', '/reels', Play, 'Watch reels', ['/baddiereels', '/reels-tv', '/vibe']),
      row('BaddieVibes', '/vibes/welcome', Film, 'Discover community content', ['/vibes', '/baddievibes', '/shorts']),
      row('Find People', '/people/find', UsersRound, 'Find creators to follow'),
    ] },
    { label: 'Digital identity', items: [
      row('BaddieLink', '/baddielink', Link2, 'Link in bio'),
      row('BaddiePages', '/baddiepages', IdCard, 'Creator websites', ['/baddiepage']),
      row('BaddieTap', '/tap', Nfc, 'Digital cards, NFC and QR', ['/tap-in']),
      row('Activate My Card', '/register-card', Nfc),
    ] },
    { label: 'Communities', items: [
      row('HBCU Baddies', '/hbcu-baddies', UsersRound),
      row('BaddieTrucker', '/baddietrucker', UsersRound, '', ['/trucker']),
      row('More communities', '/links', UsersRound, '', ['/destinations']),
    ] },
    { label: user ? 'Your account' : 'Member tools', items: [
      ...(user ? [row('My public profile', profile || '/dashboard', User, handle ? `@${handle}` : 'Set up your page')] : []),
      row('Creator Studio', account('/dashboard'), Settings, 'Manage your profile and content', ['/links-studio', '/page-designer', '/creator/earnings']),
      row('Messages', account('/messages'), MessagesSquare, user ? 'Your conversations' : 'Sign in to view your conversations'),
      row('Privacy Center', account('/privacy-center'), ShieldCheck, 'Manage your privacy choices'),
      ...(user?.role === 'admin' ? [row('Admin console', '/admin', ShieldCheck)] : []),
    ] },
    { label: 'Help & resources', items: [
      row('Jasmine AI', '/jasmine', Sparkles, 'Explore Baddie AI'),
      row('Features', '/features', Link2), row('Pricing', '/pricing', IdCard),
      row('How it works', '/how-it-works', CircleHelp), row('Help Center', '/help', CircleHelp),
      row('Download App', '/download', Download),
    ] },
  ];
}