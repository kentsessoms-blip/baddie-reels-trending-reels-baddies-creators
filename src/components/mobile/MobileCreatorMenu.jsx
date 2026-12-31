import React from 'react';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import MobileNotificationCenter from '@/components/notifications/MobileNotificationCenter';
import { base44 } from '@/api/base44Client';
import { vibesCreatePath } from '@/lib/vibesCreateIntent';

export default function MobileCreatorMenu({ mode, close, user, profile }) {
  const studio = (tab) => `/dashboard?tab=${tab}`;
  const handle = encodeURIComponent(profile?.username || '');
  const links = mode === 'create' ? [
    ['Upload a Reel', vibesCreatePath('upload')], ['Add a Link', `${studio('links')}&add=1`],
    ['Add a Portfolio Project', `${studio('portfolio')}&add=1`], ['Edit My Profile', studio('profile')],
  ] : [
    ['Edit Profile', studio('profile')], ['My Links', studio('links')], ['My Reels', studio('reels')],
    ['My Portfolio', studio('portfolio')], ['My Followers', studio('followers')],
    ['Saved Profiles', '/saved-profiles'], ...(handle ? [['Saved Reels', `/link/${handle}?view=saved`]] : []),
    ['Messages', '/messages'], ['Analytics', studio('analytics')], ['My NFC Cards', studio('mycards')],
    ['My QR Code', studio('identity')], ['Subscription and Billing', studio('pro')],
    ['Account Settings', '/privacy-center'], ['Dashboard', '/dashboard'], ['My Tap', '/my-tap'], ['Help', '/help'],
  ];
  return <Sheet open={!!mode} onOpenChange={(open) => { if (!open) close(); }}>
    <SheetContent side="bottom" className="mx-auto max-h-[75dvh] max-w-lg overflow-y-auto rounded-t-3xl pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <SheetTitle>{mode === 'create' ? 'Create' : 'Your profile'}</SheetTitle>
      <SheetDescription>{mode === 'create' ? 'Choose what to create or edit.' : 'Manage your Baddie.id account.'}</SheetDescription>
      <div className="mt-4 grid gap-1.5">
        {links.map(([label, to]) => <Link key={label} to={to} onClick={close} className="flex min-h-11 items-center rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted">{label}</Link>)}
        {mode === 'profile' && user && <><button type="button" className="min-h-11 rounded-lg border px-3 text-left text-sm font-medium" onClick={() => { close(); window.dispatchEvent(new Event('open-josyln')); }}>Jasmine AI</button><MobileNotificationCenter user={user} /><button type="button" className="min-h-11 rounded-lg border px-3 text-left text-sm font-medium text-destructive" onClick={() => base44.auth.logout('/')}>Logout</button></>}
      </div>
    </SheetContent>
  </Sheet>;
}