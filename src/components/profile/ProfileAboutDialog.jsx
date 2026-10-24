import React from "react";
import { BadgeCheck, Link2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// "About this profile" — public information only. Never shows email, phone,
// account age, member ids, payment or any private profile field.
export default function ProfileAboutDialog({ profile, open, onOpenChange }) {
  if (!profile) return null;
  const name = profile.display_name || profile.username || "This member";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-base">About this profile</DialogTitle>
          <DialogDescription>Everything shown here is published by the member.</DialogDescription>
        </DialogHeader>

        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Name</dt>
            <dd className="mt-0.5 font-semibold">{name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">BaddieLink handle</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 font-semibold">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />@{profile.username}
            </dd>
          </div>
          {profile.verified === true && (
            <div>
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Verified Baddie
              </dt>
              <dd className="mt-0.5 leading-relaxed">
                BaddieLink reviewed this member's verification request and approved it. The badge means the profile passed that review; it is not a
                guarantee about anything the member links to.
              </dd>
            </div>
          )}
        </dl>

        <p className="text-xs leading-relaxed text-muted-foreground">
          This profile is published on BaddieLink. Members choose what to publish, and they can change it at any time.
        </p>
      </DialogContent>
    </Dialog>
  );
}