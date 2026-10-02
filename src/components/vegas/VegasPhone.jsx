import React from 'react';
import { Instagram, Music2, Youtube, Camera, CircleDot } from 'lucide-react';

const socials = [
  { label: 'Instagram', handle: '@yourname', Icon: Instagram },
  { label: 'TikTok', handle: '@yourname', Icon: Music2 },
  { label: 'YouTube', handle: 'Watch my videos', Icon: Youtube },
  { label: 'Snapchat', handle: 'Add me', Icon: Camera },
  { label: 'Pinterest', handle: 'Get inspired', Icon: CircleDot },
];

export default function VegasPhone() {
  return <div className="vg-phone-section" aria-label="Example BaddieLink profile with social links">
    <div className="vg-phone">
      <div className="vg-screen">
        <span className="vg-speaker" aria-hidden="true" />
        <div className="vg-avatar">B</div>
        <h2>Your BaddieLink</h2>
        <p>Your good looks. Your bad influence. One link.</p>
        <div className="vg-socials">{socials.map(({ label, handle, Icon }) => <div className="vg-social" key={label}>
          <span className="vg-social-icon"><Icon size={20} /></span>
          <span><strong>{label}</strong><small>{handle}</small></span>
          <span className="vg-social-arrow" aria-hidden="true">›</span>
        </div>)}</div>
      </div>
    </div>
  </div>;
}