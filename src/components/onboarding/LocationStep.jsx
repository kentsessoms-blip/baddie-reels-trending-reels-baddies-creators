import React from 'react';
import ProfileLocationPanel from '@/components/profile/ProfileLocationPanel';

// The post-verification onboarding step. It is skippable: everything here can
// be done later under Edit Profile, and skipping leaves the location private.
export default function LocationStep({ onDone, onSkip }) {
  return (
    <section className="space-y-5">
      <ProfileLocationPanel
        framed={false}
        completionLabel="Save my city"
        skipLabel="Skip for now"
        onDone={onDone}
        onSkip={onSkip}
      />
    </section>
  );
}