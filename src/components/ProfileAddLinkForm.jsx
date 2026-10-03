import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import AddLinkPanel from "@/components/AddLinkPanel";

export default function ProfileAddLinkForm({ profileId }) {
  const [formKey, setFormKey] = useState(0);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["profile-next-link-order", profileId],
    queryFn: () => base44.entities.BaddieLink.filter({ profile_id: profileId }, { sort: "-order", limit: 1, fields: ["order"] }),
  });
  const onAdded = async () => {
    await refetch();
    setFormKey((key) => key + 1);
  };
  return (
    <section className="min-w-0 w-full space-y-3" aria-label="Add links">
      <h2 className="text-lg font-bold">Add links</h2>
      {isLoading ? <p className="text-sm text-muted-foreground">Loading link form…</p> : error ? <p role="alert">Unable to load the link form.</p> : (
        <AddLinkPanel key={formKey} profileId={profileId} order={(data?.items?.[0]?.order ?? -1) + 1} initialMode="custom" autoFocusUrl={false} onAdded={onAdded} />
      )}
    </section>
  );
}