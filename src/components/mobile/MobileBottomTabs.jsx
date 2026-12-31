import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Clapperboard, Plus, Compass, UserRound } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Image } from '@/components/ui/image';
import MobileCreatorMenu from '@/components/mobile/MobileCreatorMenu';

const AUTH = /^\/(login|register|forgot-password|reset-password|mfa|onboarding)(\/|$)/i;
const TABS = [['/', 'Home', Home], ['/reels', 'Reels', Clapperboard], ['/people/find', 'Discover', Compass]];
export default function MobileBottomTabs() {
  const { user, isLoadingAuth, isLoadingPublicSettings } = useAuth();
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState(null);
  const visible = !AUTH.test(pathname) && !isLoadingAuth && !isLoadingPublicSettings;
  const own = useQuery({ queryKey: ['mobile-own-profile', user?.id], enabled: visible && !!user?.id,
    queryFn: async () => (await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] || null });
  const profile = own.data;
  const current = pathname + search + hash;
  const create = new URLSearchParams(search);
  const resumeCreate = create.get('mobileCreate') === '1';
  useEffect(() => {
    if (!visible || !user || !resumeCreate) return;
    const params = new URLSearchParams(search);
    params.delete('mobileCreate');
    navigate({ pathname, search: params.toString(), hash }, { replace: true });
    setMode('create');
  }, [visible, user, resumeCreate, pathname, search, hash, navigate]);
  if (!visible) return null;
  const login = (to) => `/login?returnTo=${encodeURIComponent(to)}`;
  const ownPath = profile?.username ? `/profile/${encodeURIComponent(profile.username)}` : own.isError ? '/dashboard' : '/onboarding';
  const tab = ([to, label, Icon]) => <Link key={to} to={to} className="mobile-app-tab" aria-current={pathname === to ? 'page' : undefined}><Icon size={21} aria-hidden="true"/><span>{label}</span></Link>;
  return <>
    <nav className="mobile-app-tabs mobile-primary-tabs" aria-label="Main navigation">
      {tab(TABS[0])}{tab(TABS[1])}
      <button type="button" className="mobile-app-tab" aria-haspopup="dialog" onClick={() => { if (user) setMode('create'); else { create.set('mobileCreate', '1'); navigate(login(`${pathname}?${create}${hash}`)); } }}><Plus size={23} aria-hidden="true"/><span>Create</span></button>
      {tab(TABS[2])}
      <Link className="mobile-app-tab" aria-current={user && pathname === ownPath ? 'page' : undefined} to={user ? ownPath : login(current)} onClick={(event) => { if (!user) return; if (own.isPending) { event.preventDefault(); return; } if (profile) setMode('profile'); }}>
        {user && profile?.photo_url ? <Image src={profile.photo_url} alt="" className="size-6 overflow-hidden rounded-full object-cover" /> : <UserRound size={21} aria-hidden="true"/>}<span>{user ? 'Profile' : 'Sign In'}</span>
      </Link>
    </nav>
    <MobileCreatorMenu mode={mode} close={() => setMode(null)} user={user} profile={profile}/>
  </>;
}