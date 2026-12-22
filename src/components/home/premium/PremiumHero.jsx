import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Calendar, ExternalLink, Instagram, Link2, Play, ShoppingBag, Youtube } from "lucide-react";
import { normalizeClaimHandle } from "@/lib/premiumDiscovery";
import { useAuth } from "@/lib/AuthContext";

export default function PremiumHero() {
  const [handle, setHandle] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();
  const claim = (event) => {
    event.preventDefault();
    try {
      if (handle) sessionStorage.setItem("baddielink_username", handle);
      else sessionStorage.removeItem("baddielink_username");
    } catch { /* Storage is optional; onboarding still works. */ }
    navigate(user ? "/onboarding" : "/register");
  };

  return (
    <section className="pr-hero">
      <div className="pr-wrap pr-hero-grid">
        <div className="pr-hero-copy">
          <p className="pr-kicker">Link in bio meets Reels</p>
          <h1>All your links.<br />All your <span>Reels.</span><br />One BaddieLink.</h1>
          <p className="pr-lead">Build your creator profile, bring your audience everywhere you go, and turn your content into connections, bookings and sales.</p>
          <form className="pr-claim" onSubmit={claim}>
            <label className="pr-handle">
              <span>baddielink.me/</span>
              <input aria-label="Choose your username" placeholder="yourname" autoComplete="off" maxLength={30}
                value={handle} onChange={(event) => setHandle(normalizeClaimHandle(event.target.value))} />
            </label>
            <button className="pr-btn" type="submit">Claim your link <ArrowUpRight size={17} aria-hidden="true" /></button>
          </form>
          <div className="pr-hero-links">
            <span>Free to start</span>
            <Link className="pr-play-small" to="/reels"><Play size={16} aria-hidden="true" /> Watch Reels</Link>
          </div>
          <div className="pr-hero-platforms" aria-label="Bring your social and business links together">
            <Instagram size={18} aria-hidden="true" /><Youtube size={20} aria-hidden="true" />
            <ShoppingBag size={18} aria-hidden="true" /><Calendar size={18} aria-hidden="true" /><Link2 size={18} aria-hidden="true" />
            <span>All in one place.</span>
          </div>
        </div>
        <div className="pr-stage" aria-label="Illustrative BaddieLink profile and Reels preview">
          <div className="pr-halo" />
          <div className="pr-phone pr-side pr-left" aria-hidden="true">
            <div className="pr-screen"><div className="pr-portrait pr-p2" /><div className="pr-side-caption"><span className="pr-demo-label">Reel preview</span><strong>Discover your next creator</strong></div></div>
          </div>
          <div className="pr-phone pr-side pr-right" aria-hidden="true">
            <div className="pr-screen"><div className="pr-portrait pr-p3" /><div className="pr-side-caption"><span className="pr-demo-label">Reel preview</span><strong>Show what makes you, you.</strong></div></div>
          </div>
          <div className="pr-phone pr-middle" aria-hidden="true">
            <div className="pr-screen">
              <div className="pr-profile-cover" /><div className="pr-notch" />
              <div className="pr-profile-body">
                <div className="pr-avatar" />
                <h3>Jada Monroe</h3><p>@jadastudio · Example profile</p>
                <div className="pr-socials"><Instagram size={16} /><Youtube size={18} /><Link2 size={16} /></div>
                <div className="pr-profile-link pr-primary"><ShoppingBag size={14} /> Shop my favorites <ExternalLink size={12} /></div>
                <div className="pr-profile-link"><Calendar size={14} /> Book a collab <ExternalLink size={12} /></div>
                <div className="pr-profile-link"><Play size={14} /> Watch my latest Reel <ExternalLink size={12} /></div>
                <div className="pr-mini-label">My Reels</div>
                <div className="pr-mini-reels"><div className="pr-portrait pr-p1">▶</div><div className="pr-portrait pr-p2">▶</div><div className="pr-portrait pr-p3">▶</div></div>
                <div className="pr-phone-brand">BADDIE<span>LINK</span></div>
              </div>
            </div>
          </div>
          <div className="pr-float-tag pr-tag-one"><Play size={19} /><div>Reels<small>Get discovered</small></div></div>
          <div className="pr-float-tag pr-tag-two"><Link2 size={19} /><div>One profile<small>Your links & content</small></div></div>
          <span className="pr-stage-note">Illustrative creator profile</span>
        </div>
      </div>
    </section>
  );
}
