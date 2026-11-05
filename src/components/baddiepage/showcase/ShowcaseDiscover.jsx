import React from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useShowcaseFeed } from '@/components/showcase/useShowcaseFeed';
import PublicBaddiePageCard from '@/components/baddiepage/PublicBaddiePageCard';
export default function ShowcaseDiscover({ open, onClose }) {
  const {items,status,error,retry,hasMore,loadMore,loadingMore} = useShowcaseFeed({scope:'featured',limit:12});
  return <Dialog open={open} onOpenChange={value => { if (!value) onClose(); }}><DialogContent className="bps-dialog"><DialogTitle>Discover BaddiePages</DialogTitle><DialogDescription>Real members who opted into discovery.</DialogDescription>{status === 'loading' ? <p>Loading pages…</p> : status === 'error' ? <><p>{error}</p><button onClick={retry} className="bps-button">Try again</button></> : <><div className="bps-discover-grid">{items.map(card => <PublicBaddiePageCard key={card.id} card={card} />)}</div>{items.length === 0 && <p>No featured pages are listed yet.</p>}{hasMore && <button onClick={loadMore} disabled={loadingMore} className="bps-button">{loadingMore ? 'Loading…' : 'Load more'}</button>}</>}</DialogContent></Dialog>;
}