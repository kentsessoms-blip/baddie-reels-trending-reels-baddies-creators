import React, { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";
import FulfillmentQueue from "@/components/FulfillmentQueue";

// Fulfillment needs the live order list, so it loads its own page of CardOrders
// and hands the same reload callback to the queue.
export default function AdminFulfillmentSection() {
  const [orders, setOrders] = useState(null);

  const load = useCallback(async () => {
    try {
      const page = await base44.entities.CardOrder.filter({}, { sort: "-created_date", limit: 200 });
      setOrders(page.items || []);
    } catch {
      setOrders([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (orders === null) return <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" /></div>;

  return <FulfillmentQueue orders={orders} onReload={load} />;
}