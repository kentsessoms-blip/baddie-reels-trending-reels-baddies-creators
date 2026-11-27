import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Signed-in management of a booking. The creator can cancel or complete a
// session; the member who booked it can cancel their own.
const ACTIONS: Record<string, string> = {
  cancel: 'canceled',
  complete: 'completed',
};

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((error: any) => (error?.status === 401 ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const bookingId = String(body?.booking_id || '').trim();
    const nextStatus = ACTIONS[String(body?.action || '')];
    if (!bookingId || !nextStatus) return Response.json({ error: 'invalid_request' }, { status: 400 });

    const booking = await base44.asServiceRole.entities.Booking
      .get(bookingId)
      .catch((error: any) => (error?.status === 404 ? null : Promise.reject(error)));
    if (!booking) return Response.json({ error: 'not_found' }, { status: 404 });

    const isCreator = booking.owner_id === user.id || user.role === 'admin';
    const isBooker = booking.booker_user_id === user.id || booking.created_by_id === user.id;
    const allowed = nextStatus === 'canceled' ? isCreator || isBooker : isCreator;
    if (!allowed) return Response.json({ error: 'forbidden' }, { status: 403 });
    if (booking.status !== 'confirmed') return Response.json({ error: 'not_open' }, { status: 409 });

    const updated = await base44.asServiceRole.entities.Booking.update(bookingId, { status: nextStatus });
    return Response.json({ ok: true, booking: updated });
  } catch (error: any) {
    console.error('manageBooking failed', error?.message);
    return Response.json({ error: 'unavailable' }, { status: 500 });
  }
}