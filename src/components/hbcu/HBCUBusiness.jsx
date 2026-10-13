import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { Scissors, Paintbrush, Shirt, Sparkles, Camera, Video, Palette, Music, BookOpen, PenTool, Building2, Store } from 'lucide-react';
const types = [[Scissors,'Hair'],[Paintbrush,'Nails'],[Shirt,'Fashion'],[Sparkles,'Beauty'],[Camera,'Photography'],[Video,'Content creators'],[Palette,'Artists'],[Music,'DJs'],[BookOpen,'Tutors'],[PenTool,'Designers'],[Building2,'Campus orgs'],[Store,'Small businesses']];
export default function HBCUBusiness() {
 return <section id="businesses" className="hb-panel hb-business"><Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/e28e7371d_generated_image.png" alt="Illustrative AI-generated photo of a campus entrepreneur working on her laptop at a sunlit desk" loading="lazy" className="hb-business-image absolute inset-0 w-full h-full" /><div className="hb-business-shade" /><div className="hb-business-copy"><h2>HBCU Baddies <span>mean business.</span></h2><p>Your socials. Your business. Your content.<br />Your bookings. One BaddieLink.</p><div className="hb-business-types">{types.map(([Icon, label]) => <div key={label}><Icon /><span>{label}</span></div>)}</div><Link to="/register" className="hb-cta">Build My BaddieLink →</Link></div></section>;
}