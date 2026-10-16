import React, { useState } from 'react';
import MemberLocationFields from '@/components/profile/MemberLocationFields';
import AdminLocationMembers from '@/components/admin/AdminLocationMembers';
import AdminLocationVideos from '@/components/admin/AdminLocationVideos';
import AdminModeration from '@/components/admin/AdminModeration';
import useDebouncedValue from '@/hooks/useDebouncedValue';
export default function AdminLocationBrowser() {
  const [location, setLocation] = useState({ country_code: '', state_code: '', city: '' });
  const [tab, setTab] = useState('members');
  const filters = useDebouncedValue(location, 300);
  return <section className="space-y-4 rounded-2xl border border-vibes-paper/15 bg-vibes-panel p-4 text-vibes-paper sm:p-5" aria-label="Location directory">
    <h2 className="text-lg font-bold">Location directory</h2>
    <MemberLocationFields value={location} onChange={setLocation} filtering />
    <div role="tablist" aria-label="Location directory views" className="flex flex-wrap gap-2">{['members', 'videos', 'reports', 'signups'].map(item => <button key={item} role="tab" aria-selected={tab === item} type="button" onClick={() => setTab(item)} className={tab === item ? 'min-h-11 rounded-full bg-vibes-pink px-4 text-sm font-bold text-vibes-black' : 'min-h-11 rounded-full border border-vibes-paper/20 px-4 text-sm capitalize'}>{item[0].toUpperCase() + item.slice(1)}</button>)}</div>
    {tab === 'members' || tab === 'signups' ? <AdminLocationMembers key={tab} location={filters} signups={tab === 'signups'} /> : tab === 'videos' ? <AdminLocationVideos location={filters} /> : <AdminModeration location={filters} />}
  </section>;
}