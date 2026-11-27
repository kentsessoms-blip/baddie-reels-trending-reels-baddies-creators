import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { findProfileByUsername } from '../../shared/profileLookup.ts';
import { buildSlotDays, isValidTimezone, slotIsOpen, DEFAULT_TIMEZONE } from '../../shared/booking.ts';

// Public: books an open slot on a creator's profile. Slots are confirmed
// immediately (no approval step), so the requested time is re-validated against
// the same rules the profile used to show it, including already-taken times.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const profileId = String(body?.profile_id || '').trim();
    const username = String(body?.username || '').trim().replace(/^@/, '').toLowerCase();
    const startsAt = String(body?.starts_at || '').trim();
    const name = String(body?.name || '').trim().slice(0, 80);
    const email = String(body?.email || '').trim().slice(0, 160);
    const note = String(body?.note || '').trim().slice(0, 500);

    if (!startsAt || !Number.isFinite(new Date(startsAt).getTime())) {
      return Response.json({ error: 'invalid_slot' }, { status: 400 });
    }
    if (!name) return Response.json({ error: 'missing_name' }, { status: 400 });
    if (!EMAIL.test(email)) return Response.json({ error: 'invalid_email' }, { status: 400 });

    let profile: any = null;
    if (profileId) {
      profile = await base44.asServiceRole.entities.BaddieProfile
        .get(profileId)
        .catch((error: any) => (error?.status === 404 ? null : Promise.reject(error)));
    } else if (username) {
      profile = await findProfileByUsername(base44, username);
    }
    if (!profile) return Response.json({ error: 'not_found' }, { status: 404 });

    const [availability] = await base44.asServiceRole.entities.BookingAvailability.filter(
      { profile_id: profile.id, owner_id: profile.created_by_id },
      '-created_date',
      1,
    );
    if (!availability?.enabled) return Response.json({ error: 'booking_closed' }, { status: 403 });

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

    if (!slotIsOpen(days, startsAt)) {
      return Response.json({ error: 'slot_taken' }, { status: 409 });
    }

    const viewer = await base44.auth.me().catch(() => null);
    const booking = await base44.asServiceRole.entities.Booking.create({
      profile_id: profile.id,
      owner_id: profile.created_by_id,
      booker_user_id: viewer?.id || '',
      name,
      email,
      note,
      starts_at: startsAt,
      duration_minutes: Number(availability.session_minutes) || 30,
      timezone,
      status: 'confirmed',
    });

    return Response.json({
      ok: true,
      status: booking?.status || 'confirmed',
      starts_at: startsAt,
      booking_id: booking?.id || '',
    });
  } catch (error: any) {
    console.error('createBooking failed', error?.message);
    return Response.json({ error: 'unavailable' }, { status: 500 });
  }
}