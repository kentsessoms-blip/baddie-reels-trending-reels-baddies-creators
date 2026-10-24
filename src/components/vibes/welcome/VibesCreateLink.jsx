import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { vibesCreateHref } from "@/lib/vibesCreateIntent";

// The single Create control used by the BaddieVibes welcome/marketing pages.
// Signed-in members land straight on the composer; logged-out visitors sign in
// first and return to the composer instead of their profile.
export default function VibesCreateLink({ className, icon: Icon, label = "Create a Vibe" }) {
  const { user } = useAuth();
  return (
    <Link to={vibesCreateHref(!!user)} className={className}>
      {Icon ? <Icon className="h-4 w-4" /> : null} {label}
    </Link>
  );
}