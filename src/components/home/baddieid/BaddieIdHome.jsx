import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Crown, Flame, Nfc, Play, Sparkles, Trophy } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { useAuth } from '@/lib/AuthContext';
import MemberAvatarRail from '@/components/profile/rail/MemberAvatarRail';
import BaddieIdNavigation from '@/components/home/baddieid/BaddieIdNavigation';
import BaddieIdHotReels from '@/components/home/baddieid/BaddieIdHotReels';
import '@/components/home/baddieid/baddie-id-home.css';

const shortcuts = [['BaddieLink', '/baddielink', Crown], ['Reels', '/reels', Play], ['BaddieTap', '/tap', Nfc], ['Competitions', '/baddest-baddie', Trophy], ['Jasmine AI', '/jasmine', Sparkles]];
const heroPhoto = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/b0193b3ee9d4e88faec9ddcffbb92c7a_generated_image.png';

export default function BaddieIdHome() {
  const { user } = useAuth();
  return (
    <div className="bih-home">
      <BaddieIdNavigation user={user} />
      <section className="bih-hero">
        <Image src={heroPhoto} alt="" className="bih-hero-image" loading="eager" fetchPriority="high" />
        <div className="bih-hero-copy">
          <h1>Baddie<span>.id</span></h1>
          <p>Your Links. <em>Your</em> Reels. Your World.</p>
          <div className="bih-hero-actions">
            <Link to={user ? '/dashboard' : '/register'}>Create Profile</Link>
            <Link to="/reels">Explore Reels</Link>
          </div>
        </div>
      </section>
      <nav className="bih-shortcuts" aria-label="Baddie products">
        {shortcuts.map(([label, to, Icon]) => <Link key={to} to={to}><Icon aria-hidden="true" /><span>{label}</span></Link>)}
      </nav>
      <section aria-labelledby="bih-trending">
        <div className="bih-section-head">
          <h2 id="bih-trending">Trending Baddies <Flame aria-hidden="true" /></h2>
          <Link to="/people/find">See All <ChevronRight size={16} aria-hidden="true" /></Link>
        </div>
        <MemberAvatarRail showHandles trending />
      </section>
      <BaddieIdHotReels user={user} />
    </div>
  );
}