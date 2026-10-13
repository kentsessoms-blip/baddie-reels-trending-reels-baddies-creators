import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { Instagram, Music2, Youtube, ShoppingBag, CalendarDays, Heart, ArrowUpRight } from 'lucide-react';
import '@/components/hbcu/HBCUPhonePreview.css';

const links = [[Instagram, 'Instagram'], [Music2, 'TikTok'], [Youtube, 'YouTube'], [ShoppingBag, 'Shop My Look'], [CalendarDays, 'Book a Collab'], [Heart, 'Support My Business']];
export default function HBCUPhonePreview() {
  return <section className="hb-bio-preview" aria-label="HBCU Baddies link-in-bio phone preview">
    <div className="hb-bio-copy">
      <p className="hb-bio-eyebrow">Your campus. Your personal brand.</p>
      <h2>Link to Bio For <span>HBCUBaddies</span></h2>
      <p>All your socials, content, shop, and bookings. One link that looks like you.</p>
      <Link to="/register" className="hb-cta">Create Your BaddieLink →</Link>
    </div>
    <div className="hb-bio-phone">
      <div className="hb-bio-screen">
        <div className="hb-bio-speaker" aria-hidden="true" />
        <p className="hb-bio-label">HBCU BADDIES</p>
        <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/c9b1372a3_generated_image.png" alt="Illustrative AI-generated profile photo of a smiling campus creator" focalPointX={0.5} focalPointY={0.4} loading="lazy" className="hb-bio-avatar overflow-hidden rounded-full" />
        <h3>@yourname</h3>
        <p className="hb-bio-campus">Representing My HBCU</p>
        <p className="hb-bio-description">Campus life. Creator energy. My world.</p>
        <div className="hb-bio-socials" aria-hidden="true"><Instagram size={18} /><Music2 size={18} /><Youtube size={18} /></div>
        <div className="hb-bio-links">{links.map(([Icon, label]) => <div key={label}><Icon size={17} /><span>{label}</span><ArrowUpRight size={14} /></div>)}</div>
        <strong className="hb-bio-wordmark">BaddieLink.me</strong>
        <small className="hb-bio-example">Example profile</small>
      </div>
    </div>
  </section>;
}