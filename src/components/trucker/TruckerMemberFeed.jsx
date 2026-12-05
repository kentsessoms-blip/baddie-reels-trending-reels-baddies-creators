import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Users } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useShowcaseFeed } from '@/components/showcase/useShowcaseFeed';
import TruckerProfileCard from '@/components/trucker/TruckerProfileCard';

// Real BaddieTrucker members, read through the same approved, opt-in showcase
// function the rest of the network uses. Nothing is padded or invented: an empty
// result is shown as an empty result, with the way to join.
export default function TruckerMemberFeed({
  limit = 12,
  emptyTitle = 'The first crew starts with you.',
  emptyBody = 'No member profiles are listed here yet. Trucking community discovery needs explicit opt-in, general discovery consent, approval and a public profile.',
}) {
  const { user } = useAuth();
  const feed = useShowcaseFeed({ scope: 'all', collection: 'trucker', limit });
  const joinPath = user ? '/dashboard?tab=featured' : '/register?returnTo=%2Fdashboard%3Ftab%3Dfeatured';

  if (feed.status === 'loading') {
    return (
      <div className="btr-feed-state" role="status">
        <Loader2 className="animate-spin" size={24} aria-hidden="true" />
        <p>Finding your road crew…</p>
      </div>
    );
  }

  if (feed.status === 'error') {
    return (
      <div className="btr-feed-state" role="alert">
        <p>{feed.error || 'We couldn’t load the community right now.'}</p>
        <button type="button" className="btr-button" onClick={feed.retry}>Try again</button>
      </div>
    );
  }

  if (!feed.items.length) {
    const paused = feed.data?.state === 'disabled';
    return (
      <div className="btr-feed-state">
        <Users size={35} aria-hidden="true" />
        <h3>{paused ? 'Discovery is taking a pit stop.' : emptyTitle}</h3>
        <p>
          {paused
            ? 'Member discovery is paused right now. You can still create and manage your profile.'
            : emptyBody}
        </p>
        <Link className="btr-text-link" to={joinPath}>Set up my discovery preferences ↗</Link>
      </div>
    );
  }

  return (
    <>
      <div className="btr-profile-grid">
        {feed.items.map((card) => <TruckerProfileCard key={card.id} card={card} />)}
      </div>
      {feed.hasMore && (
        <button
          type="button"
          className="btr-button btr-load-more"
          disabled={feed.loadingMore}
          onClick={feed.loadMore}
        >
          {feed.loadingMore ? 'Loading…' : 'Meet more members'}
        </button>
      )}
      <p className="btr-discovery-note">
        You choose to be seen. Listings require explicit trucking-community opt-in, general discovery consent, approval
        and a public profile. No live routes or precise locations are shared. Manage or withdraw in{' '}
        <Link to={joinPath}>Get Featured</Link>.
      </p>
    </>
  );
}