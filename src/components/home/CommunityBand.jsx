import React from "react";
import { Link } from "react-router-dom";
import { Heart, Users, BarChart3 } from "lucide-react";

export default function CommunityBand() {
  return <section className="bt-community"><div><h2>PRETTY PEOPLE MAKE<br /><span>POWERFUL CONNECTIONS</span></h2><p>Your next customer, collaborator, follower, or friend should be one tap away.</p></div><div className="bt-community-stats"><span><Heart /><b>YOU</b><small>YOUR BRAND</small></span><span><Users /><b>REAL</b><small>CONNECTIONS</small></span><span><BarChart3 /><b>MORE</b><small>OPPORTUNITIES</small></span></div><Link to="/register" className="bt-pill bt-large">Create Free Profile</Link></section>;
}