import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

export default function ProfileViewCounter({ profile }) {
  const { user } = useAuth();
  const owner = !!user?.id && user.id === profile.created_by_id;
  const { data, isError } = useQuery({
    queryKey: ['profile-view-counter', profile.id, user?.id],
    enabled: owner,
    queryFn: () => {
      const scope = { profile_id: profile.id, owner_id: user.id };
      return Promise.all([
        base44.entities.ProfileVisit.count(scope),
        base44.entities.CardTap.count({ ...scope, source: { $in: ['nfc', 'qr'] } }),
      ]);
    },
  });
  if (!owner) return null;
  return <aside aria-label="Private profile activity" className="mx-auto my-3 w-fit rounded-xl border border-border bg-card px-3 py-2 text-center text-xs text-card-foreground">
    {isError ? 'Profile counts unavailable' : !data ? 'Loading profile counts…' : <>
      <div>{data[0].toLocaleString()} profile views · {data[1].toLocaleString()} card taps and scans</div>
      <div className="text-muted-foreground">Only you see this. Counts include repeat activity.</div>
    </>}
  </aside>;
}