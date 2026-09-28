import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { UserRound, Link2, Wifi, QrCode, CircleDollarSign, UsersRound } from 'lucide-react';
import AfricaPhonePreview from '@/components/africa/AfricaPhonePreview';

const features = [
  { icon: UserRound, title: 'Create Your Profile', note: 'Show the real you' },
  { icon: Link2, title: 'All Your Links', note: 'Socials, bookings, content' },
  { icon: Wifi, title: 'NFC Connect', note: 'Tap. Connect. Grow.' },
  { icon: QrCode, title: 'QR Code', note: 'Scan anytime' },
  { icon: CircleDollarSign, title: 'Earn & Grow', note: 'Tips, sales, subscriptions' },
  { icon: UsersRound, title: 'Join the Community', note: 'Across Africa & worldwide' },
];
export default function AfricaReferenceHero() {
  return <section className="relative bg-africa-paper text-africa-ink">
    <div className="relative min-h-[690px] md:min-h-[610px] overflow-hidden">
      <Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/fe43d3345_generated_image.png" alt="African fashion creator with Table Mountain in the background" className="absolute inset-0 w-full h-full object-cover object-[60%_center]" fetchPriority="high" />
      <div className="absolute inset-0 bg-gradient-to-r from-africa-paper via-africa-paper/80 to-africa-paper/5 md:via-africa-paper/35" />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 flex flex-col md:flex-row md:items-center md:justify-between gap-8 min-h-[690px] md:min-h-[610px]">
        <div className="relative z-10 max-w-md md:max-w-[42%]">
          <p className="text-africa-pink text-xs font-extrabold tracking-[0.22em] uppercase mb-3">Africa's creator community</p>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.94]">Real Baddies.<br />Real <span className="text-africa-pink">Africa.</span></h1>
          <p className="mt-5 text-base md:text-lg font-medium leading-snug max-w-sm">Discover, follow, and connect with creators across Africa. Your links, your world — all in one place.</p>
          <div className="flex flex-wrap gap-3 mt-7"><Link to="/register" className="rounded-full bg-africa-pink text-africa-paper font-bold px-6 py-3 text-sm hover:opacity-90">Join Baddies.Africa →</Link><Link to="/africa#featured" className="rounded-full border border-africa-ink px-6 py-3 text-sm font-bold hover:bg-africa-ink hover:text-africa-paper">Explore Creators</Link></div>
          <p className="mt-7 text-sm font-semibold">🇿🇦 🇳🇬 🇬🇭 🇰🇪 🇹🇿 🇺🇬 <span className="font-normal">and more to come</span></p>
        </div>
        <div className="relative z-10 self-end md:self-center scale-[0.82] sm:scale-90 lg:scale-100 origin-bottom md:origin-center -my-10 md:my-0"><AfricaPhonePreview /></div>
      </div>
    </div>
    <div id="community" className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-3 z-20"><div className="rounded-2xl bg-africa-paper shadow-xl border border-africa-ink/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 p-4">{features.map(({ icon: Icon, title, note }) => <div key={title} className="flex items-center gap-2 p-2"><Icon className="w-6 h-6 text-africa-pink shrink-0" /><div><p className="font-bold text-[11px] leading-tight">{title}</p><p className="text-[10px] text-africa-ink/65 leading-tight mt-1">{note}</p></div></div>)}</div></div>
  </section>;
}