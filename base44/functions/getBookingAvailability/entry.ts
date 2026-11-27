import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { findProfileByUsername } from '../../shared/profileLookup.ts';
import { buildSlotDays, DEFAULT_TIMEZONE, isValidTimezone } from '../../shared/booking.ts';

// Public: the open session slots for a creator's profile.
// Only free times leave this endpoint — other members' bookings (names, emails,
// notes) are never returned, only the intervals they occupy.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const profileId = String(body?.profile_id || '').trim();
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();

    let profile: any = null;
    if (profileId) {
      profile = await base44.asServiceRole.entities.BaddieProfile
        .get(profileId)
        .catch((error: any) => (error?.status === 404 ? null : Promise.reject(error)));
    } else if (username) {
      profile = await findProfileByUsername(base44, username);
    }
    if (!profile) return Response.json({ enabled: false });

    const [availability] = await base44.asServiceRole.entities.BookingAvailability.filter(
      { profile_id: profile.id, owner_id: profile.created_by_id },
      '-created_date',
      1,
    );
    if (!availability?.enabled) return Response.json({ enabled: false });

    const booked = await base44.asServiceRole.entities.Booking.filter(
      { profile_id: profile.id, status: 'confirmed' },
      'starts_at',
      300,
    );

    const timezone = isValidTimezone(availability.timezone) ? availability.timezone : DEFAULT_TIMEZONE;
    const days = buildSlotDays({
      weekly: availability.weekly,
      blocked_dates: availability.blocked_dates,
      session_minutes: availability.session_minutes,
      buffer_minutes: availability.buffer_minutes,
      lead_hours: availability.lead_hours,
      horizon_days: availability.horizon_days,
      timezone,
      busy: booked,
    });

    return Response.json({
      enabled: true,
      session_title: availability.session_title || 'Session',
      session_minutes: Number(availability.session_minutes) || 30,
      timezone,
      instructions: availability.instructions || '',
      days,
    });
  } catch (error: any) {
    console.error('getBookingAvailability failed', error?.message);
    return Response.json({ enabled: false, error: 'unavailable' }, { status: 500 });
  }
}