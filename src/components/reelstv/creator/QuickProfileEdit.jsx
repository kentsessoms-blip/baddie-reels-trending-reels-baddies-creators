import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const BIO_MAX = 2000;

// The three fields a creator changes most, edited in place on their own
// profile. It saves through saveProfile, which re-checks ownership and clamps
// the bio server-side, then hands back to the page so it can refetch.
export default function QuickProfileEdit({ profile, onSaved, onCancel }) {
  const [displayName, setDisplayName] = useState(profile?.display_name || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [location, setLocation] = useState(profile?.location || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDisplayName(profile?.display_name || "");
    setBio(profile?.bio || "");
    setLocation(profile?.location || "");
    setError("");
  }, [profile?.id, profile?.display_name, profile?.bio, profile?.location]);

  const save = async (event) => {
    event.preventDefault();
    if (saving || !profile?.id) return;
    const name = displayName.trim();
    if (!name) {
      setError("Add a display name.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await base44.functions.invoke("saveProfile", {
        profileId: profile.id,
        fields: { display_name: name, bio: bio.trim(), location: location.trim() },
      });
      onSaved?.();
    } catch (err) {
      setError(err?.response?.data?.error || "Couldn't save your changes. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="rtv-quick-edit" onSubmit={save}>
      <p className="rtv-quick-edit-title">Edit your profile</p>

      <label className="rtv-quick-edit-field">
        <span>Display name</span>
        <input
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          maxLength={80}
          autoComplete="name"
          required
        />
      </label>

      <label className="rtv-quick-edit-field">
        <span>Bio</span>
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          maxLength={BIO_MAX}
          rows={4}
          placeholder="What you do, in a line or two"
        />
      </label>

      <label className="rtv-quick-edit-field">
        <span>Location</span>
        <input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          maxLength={120}
          placeholder="City, State"
        />
      </label>

      {error && (
        <p className="rtv-quick-edit-error" role="alert">
          {error}
        </p>
      )}

      <div className="rtv-quick-edit-actions">
        <button type="submit" className="rtv-btn rtv-btn-primary" disabled={saving}>
          {saving && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
          {saving ? "Saving" : "Save changes"}
        </button>
        <button type="button" className="rtv-btn rtv-btn-ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}