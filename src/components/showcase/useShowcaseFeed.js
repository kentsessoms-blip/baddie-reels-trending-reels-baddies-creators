import { useCallback, useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';

// Bounded, paginated reads from the server-side showcase functions. Every page
// is a cursor page — no full-collection reads, and "load more" is explicit.

function useFeed(functionName, params) {
  const key = JSON.stringify(params || {});
  const [data, setData] = useState(null);
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const requestId = useRef(0);
  const dataRef = useRef(null);

  const load = useCallback(async (append) => {
    const id = ++requestId.current;
    if (append) setLoadingMore(true);
    else {
      setStatus('loading');
      setError('');
    }
    try {
      const base = JSON.parse(key);
      const payload = append ? { ...base, offset: Number(dataRef.current?.next_cursor || 0) } : base;
      const res = await base44.functions.invoke(functionName, payload);
      if (id !== requestId.current) return;
      const body = res?.data || {};
      if (body.error) throw new Error(body.error);
      dataRef.current = body;
      setData(body);
      setItems((prev) => (append ? [...prev, ...(body.items || [])] : (body.items || [])));
      setStatus('ready');
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err?.response?.data?.error || err?.message || 'Something went wrong loading this section.');
      setStatus('error');
    } finally {
      if (id === requestId.current) setLoadingMore(false);
    }
  }, [functionName, key]);

  useEffect(() => {
    dataRef.current = null;
    setItems([]);
    load(false);
  }, [load]);

  const loadMore = useCallback(() => {
    if (!dataRef.current?.has_more) return;
    load(true);
  }, [load]);

  const retry = useCallback(() => load(false), [load]);

  return {
    data,
    items,
    status,
    error,
    loadingMore,
    hasMore: data?.has_more === true,
    loadMore,
    retry,
  };
}

export function useShowcaseFeed(params) {
  return useFeed('getShowcaseCreators', params);
}

export function useTrendingFeed(params) {
  return useFeed('getTrendingCreators', params);
}