import { useLayoutEffect } from 'react';

export default function useDraftChanges(draft, saved, busy, onDirtyChange) {
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useLayoutEffect(() => { onDirtyChange?.(dirty || busy); }, [dirty, busy, onDirtyChange]);
  useLayoutEffect(() => () => onDirtyChange?.(false), [onDirtyChange]);
}