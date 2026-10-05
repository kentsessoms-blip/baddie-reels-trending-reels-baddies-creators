import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { ArrowRight, Crown } from 'lucide-react';
export default function HBCUHero() {
  return <section className="hb-hero" id="home"><Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/8a70fff2d_generated_image.png" alt="Five college fashion creators on a historic HBCU campus" className="hb-hero-image absolute inset-0 w-full h-full" fetchPriority="high" /><div className="hb-hero-shade" /><div className="hb-hero-copy"><h1>HBCU <span>Baddies<Crown /></span></h1><h2>Where the <strong>baddest</strong> HBCU Baddies <strong>link up.</strong></h2><p className="hb-hero-lead">Campus. Culture. Confidence. Your Link.</p><p>Represent your school. <strong>Build your brand.</strong> Show the world what you’re doing.</p><Link to="/register" className="hb-cta hb-cta-large">Create Your BaddieLink <ArrowRight size={18} /></Link><small>FREE TO START</small></div><a href="#businesses" className="hb-sticker">What’s your<br /><strong>#BaddieLink?</strong></a></section>;
}