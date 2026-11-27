import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import AvailabilityEditor from "@/components/booking/AvailabilityEditor";
import BookingList from "@/components/booking/BookingList";

// Dashboard home for the in-app calendar: the creator's schedule plus every
// booking made from their profile.
export default function BookingManager({ profile }) {
  const [availability, setAvailability] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const load = async () => {
    const [records, rows] = await Promise.all([
      base44.entities.BookingAvailability.filter({ profile_id: profile.id }),
      base44.entities.Booking.filter({ profile_id: profile.id }),
    ]);
    setAvailability(records[0] || null);
    setBookings(rows);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [profile.id]);

  const act = async (booking, action) => {
    setBusyId(booking.id);
    try {
      const response = await base44.functions.invoke("manageBooking", { booking_id: booking.id, action });
      if (response.data?.error) throw new Error(response.data.error);
      await load();
    } catch (error) {
      toast({ title: "Could not update the booking", description: error.message, variant: "destructive" });
    } finally {
      setBusyId("");
    }
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-16 text-white/60">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const timezone = availability?.timezone || "America/New_York";

  return (
    <div className="space-y-5">
      <AvailabilityEditor profile={profile} availability={availability} onSaved={load} />
      <BookingList bookings={bookings} timezone={timezone} onAction={act} busyId={busyId} />
    </div>
  );
}