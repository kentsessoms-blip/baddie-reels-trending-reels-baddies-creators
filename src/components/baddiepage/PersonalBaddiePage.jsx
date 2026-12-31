import React from "react";
import { Link } from "react-router-dom";
import ProfileViewCounter from '@/components/profile/ProfileViewCounter';
import PersonalPageHeader from "@/components/baddiepage/PersonalPageHeader";
import PersonalPageShare from "@/components/baddiepage/PersonalPageShare";
import PersonalPageLinks from "@/components/baddiepage/PersonalPageLinks";
import BaddiePageMedia from "@/components/BaddiePageMedia";
import CreatorPortfolio from "@/components/portfolio/CreatorPortfolio";
import ProfileReelsStrip from "@/components/reels/ProfileReelsStrip";
import ProfileShortsSection from "@/components/shorts/ProfileShortsSection";
import VisitorContactForm from "@/components/VisitorContactForm";
import BookingSection from "@/components/booking/BookingSection";
import ProfileReceptionist from "@/components/ai/ProfileReceptionist";
import ProfileFooter from "@/components/profile/ProfileFooter";
import "@/components/baddiepage/personal-page.css";
import "@/components/baddiepage/personal-page-reference.css";

export default function PersonalBaddiePage({ profile, viewer, links, enabled, testimonials, portfolio = [], assistant, isOwner, url, onOpen, onTrack }) {
  return <div className="personal-baddiepage dark"><div className="personal-page-shell">
    <PersonalPageHeader profile={profile} viewer={viewer} isOwner={isOwner} />
    <ProfileViewCounter profile={profile} />
    <PersonalPageShare profile={profile} links={enabled} url={url} />
    <PersonalPageLinks links={enabled} onOpen={onOpen} onTrack={onTrack} />
    <section className="personal-page-panel"><BookingSection profile={profile} dark framed={false} theme="hsl(var(--bl-pink))" /></section>
    <div className="personal-page-columns">
      <aside><section className="personal-page-panel"><h2>About Me</h2><p className="personal-page-bio">{profile.bio || "This creator hasn't added a bio yet."}</p>{profile.location && <p>{profile.location}</p>}{profile.website && <a href={profile.website} target="_blank" rel="noopener noreferrer" className="personal-page-accent">My website ↗</a>}</section></aside>
      <main><section className="personal-page-panel"><h2>Photos & Videos</h2><BaddiePageMedia profile={profile} dark theme="hsl(var(--bl-pink))" />{!profile.gallery?.length && !profile.video_url && <p className="personal-page-empty">Photos and videos will appear here when added.</p>}</section>
      <section className="personal-page-panel"><h2>Baddie Reels</h2><p>Approved videos from @{profile.username}.</p><ProfileReelsStrip profile={profile} links={links} dark isOwner={isOwner} theme="hsl(var(--bl-pink))" /><ProfileShortsSection profile={profile} dark theme="hsl(var(--bl-pink))" />{!links.some(link => link.category === "reel") && <p className="personal-page-empty">No approved videos yet.</p>}<Link to="/vibes" className="personal-page-accent">Watch all Baddie Reels ↗</Link></section>
      {(portfolio.length > 0 || isOwner) && <section className="personal-page-panel"><CreatorPortfolio items={portfolio} theme="hsl(var(--bl-pink))" isOwner={isOwner} manageHref="/dashboard" className="mt-0" /></section>}
      {testimonials.length > 0 && <section className="personal-page-panel"><h2>Kind words</h2>{testimonials.map(review => <figure key={review.id}><blockquote>{review.quote}</blockquote><figcaption>{review.name}{review.role ? ` · ${review.role}` : ""}</figcaption></figure>)}</section>}
      {profile.show_contact_form !== false && <section id="contact-form" className="personal-page-panel"><VisitorContactForm profile={profile} links={enabled} dark theme="hsl(var(--bl-pink))" /></section>}
      {assistant?.available && <ProfileReceptionist profile={profile} assistant={assistant} dark theme="hsl(var(--bl-pink))" />}</main>
      <aside><section className="personal-page-panel"><h2>One person. Every connection.</h2><p>This page and my link in bio share one profile.</p><Link className="personal-page-button" to={`/${encodeURIComponent(profile.username)}`}>My Link in Bio ↗</Link></section></aside>
    </div>
    <section className="personal-page-join"><h2>Get Your Own BaddiePage</h2><p>Your links, photos and videos. Your world, together.</p><Link className="personal-page-button personal-page-primary" to={viewer ? "/dashboard" : "/register"}>{viewer ? "Open my dashboard" : "Create my page"}</Link></section>
    <ProfileFooter profile={profile} />
  </div></div>;
}