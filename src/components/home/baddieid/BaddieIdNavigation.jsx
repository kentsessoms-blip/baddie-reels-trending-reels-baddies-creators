import React from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bell, Clapperboard, Crown, House, MessageCircleMore, Plus, Search, UserRound } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import { vibesCreateHref } from '@/lib/vibesCreateIntent';
import { BaddieMenuTrigger } from '@/components/reelstv/shell/BaddieMenuContext';
import MobileNotificationCenter from '@/components/notifications/MobileNotificationCenter';

export default function BaddieIdNavigation({ user }) {
  const [params, setParams] = useSearchParams();
  const { data: profile } = useQuery({
    queryKey: ['member-rail-self', user?.id], enabled: !!user?.id,
    queryFn: async () => (await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] || null,
  });
  const profilePath = user ? (profile?.username ? `/profile/${encodeURIComponent(profile.username)}` : '/dashboard') : '/login?returnTo=%2Fdashboard';
  const closeAlerts = () => {
    if (!params.has('alerts')) return;
    setParams((previous) => { const next = new URLSearchParams(previous); next.delete('alerts'); return next; }, { replace: true });
  };
  return <>
    <header className="bih-header">
      <BaddieMenuTrigger className="bih-menu" size={25} />
      <Link to="/" className="bih-wordmark"><Crown aria-hidden="true" /> <b>Baddie<span>.id</span></b></Link>
      <div className="bih-header-actions">
        {user ? <MobileNotificationCenter user={user} iconOnly initialOpen={params.get('alerts') === '1'} onClose={closeAlerts} />
          : <Link to="/login?returnTo=%2F%3Falerts%3D1" aria-label="Notifications"><Bell size={23} aria-hidden="true" /></Link>}
        <Link to={user ? '/messages' : '/login?returnTo=%2Fmessages'} aria-label="Messages"><MessageCircleMore size={23} aria-hidden="true" /></Link>
      </div>
    </header>
    {createPortal(<nav className="bih-bottom" aria-label="Main navigation">
      <Link to="/" aria-current="page"><House aria-hidden="true" />Home</Link>
      <Link to="/reels"><Clapperboard aria-hidden="true" />Reels</Link>
      <Link to={vibesCreateHref(!!user)} className="bih-create"><span><Plus aria-hidden="true" /></span>Create</Link>
      <Link to="/people/find"><Search aria-hidden="true" />Discover</Link>
      <Link to={profilePath}><span className="bih-profile-icon"><UserRound aria-hidden="true" />{profile?.photo_url && <Image src={profile.photo_url} alt="" />}</span>Profile</Link>
    </nav>, document.body)}
  </>;
}