import React from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import MemberAvatarCircle from '@/components/profile/rail/MemberAvatarCircle';
import useMemberRailScroll from '@/components/profile/rail/useMemberRailScroll';
import '@/components/profile/rail/member-avatar-rail.css';

export default function MemberAvatarRail({ showHandles = false, trending = false }) {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  const own = useQuery({
    queryKey: ['member-rail-self', user?.id], enabled: !!user?.id,
    queryFn: async () => (await base44.entities.BaddieProfile.filter({ created_by_id: user.id }, '-created_date', 1))[0] || null,
  });
  const feed = useInfiniteQuery({
    queryKey: ['member-avatar-rail', user?.id || null, trending], initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      const request = { scope: 'all', view: 'avatar_rail', offset: pageParam, limit: 18 };
      if (!trending) return (await base44.functions.invoke('getShowcaseCreators', request)).data;
      const { data } = await base44.functions.invoke('getTrendingCreators', { limit: 16 });
      const ranked = data.items || [];
      if (!ranked.length) return { items: [] };
      const approved = (await base44.functions.invoke('getShowcaseCreators', { ...request, showcase_ids: ranked.map(({ id }) => id) })).data.items;
      const byHandle = new Map(approved.map((member) => [member.username.toLowerCase(), member]));
      return { items: ranked.map(({ username }) => byHandle.get(username.toLowerCase())).filter(Boolean) };
    },
    getNextPageParam: (page) => page.has_more ? Number(page.next_cursor) : undefined,
    refetchOnWindowFocus: true, retry: false,
  });
  const members = [...new Map((feed.data?.pages.flatMap(({ items }) => items) || []).map((member) => [member.id, member])).values()];
  const { ref, previous, next, step } = useMemberRailScroll();
  const selfPath = own.data?.username ? `/profile/${encodeURIComponent(own.data.username)}` : '/dashboard';
  return (
    <section className="member-rail" aria-label="Discover members" aria-busy={feed.isPending || feed.isFetchingNextPage}>
      <div className="member-rail-track" ref={ref}>
        <MemberAvatarCircle label={user ? 'You' : 'Sign In'} photo={user ? own.data?.photo_url : null}
          to={user ? selfPath : `/login?returnTo=${encodeURIComponent(pathname + search)}`} />
        {members.map((member) => <MemberAvatarCircle key={member.id} label={showHandles ? `@${member.username}` : member.display_name || `@${member.username}`}
          photo={member.photo_url} recent={member.has_recent_reel} to={`/profile/${encodeURIComponent(member.username)}`} />)}
        {feed.hasNextPage && <button type="button" className="member-rail-more" disabled={feed.isFetchingNextPage}
          onClick={() => feed.fetchNextPage()}>{feed.isFetchingNextPage ? 'Loading…' : 'More members'}</button>}
        {feed.isPending && <span className="member-rail-status" role="status">Loading members…</span>}
        {showHandles && feed.isSuccess && !members.length && <span className="member-rail-status">{trending ? 'No trending creators to show yet.' : 'No public creators to show yet.'}</span>}
        {feed.isError && !members.length && <button type="button" className="member-rail-more" onClick={() => feed.refetch()}>Retry loading members</button>}
      </div>
      {previous && <button type="button" className="member-rail-arrow member-rail-prev" aria-label="Previous members" onClick={() => step(-1, 4)}><ChevronLeft size={18} /></button>}
      {next && <button type="button" className="member-rail-arrow member-rail-next" aria-label="Next members" onClick={() => step(1, 4)}><ChevronRight size={18} /></button>}
    </section>
  );
}