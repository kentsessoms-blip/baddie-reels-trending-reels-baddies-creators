import React from "react";
import { Link } from "react-router-dom";
import { Heart, Users, BarChart3 } from "lucide-react";

export default function CommunityBand() {
  return <section className="bt-community" id="pricing"><div><h2>PRETTY PEOPLE MAKE<br /><span>POWERFUL CONNECTIONS</span></h2><p>Whether you’re a creator, model, stylist, entrepreneur, influencer, artist, or business owner — build a polished place for people to find you.</p></div><div className="bt-community-stats"><span><Heart /><b>100%</b><small>YOU</small></span><span><Users /><b>REAL</b><small>CONNECTIONS</small></span><span><BarChart3 /><b>MORE</b><small>OPPORTUNITIES</small></span></div><Link to="/register" className="bt-pill bt-large">Get Your BaddieTap →</Link></section>;
}