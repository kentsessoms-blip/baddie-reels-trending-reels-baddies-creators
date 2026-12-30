import { base44 } from '@/api/base44Client';
import { analyticsAllowed } from '@/lib/consent';

// Every analytics event in the app goes through here. Without an analytics
// grant nothing is sent at all, so declining genuinely stops the tracking.
export function trackEvent(eventName, properties) {
  if (!eventName || !analyticsAllowed()) return false;
  try {
    base44.analytics.track(properties ? { eventName, properties } : { eventName });
    return true;
  } catch (_e) {
    return false;
  }
}