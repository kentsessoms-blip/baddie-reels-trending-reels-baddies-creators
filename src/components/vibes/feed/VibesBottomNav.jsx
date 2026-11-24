import React from "react";
import { Link } from "react-router-dom";
import { Home, Play, Plus, Bell, UserRound } from "lucide-react";

export default function VibesBottomNav({ onCreate, user }) {
  const account = (path) => user ? path : `/login?returnTo=${encodeURIComponent(path)}`;
  return <nav className="vf-bottom-nav" aria-label="Main navigation">
    <Link to="/" className="vf-nav-item"><Home /><span>Home</span></Link>
    <Link to="/vibes" aria-current="page" className="vf-nav-item vf-nav-active"><Play /><span>Vibes</span></Link>
    <button type="button" onClick={onCreate} aria-label="Record or upload a Baddie Reel" className="vf-create"><Plus className="h-7 w-7" /></button>
    <Link to={account("/dashboard?tab=followers")} className="vf-nav-item"><Bell /><span>Activity</span></Link>
    <Link to={account("/dashboard?tab=profile")} className="vf-nav-item"><UserRound /><span>Profile</span></Link>
  </nav>;
}