import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { Link2, QrCode, UsersRound } from 'lucide-react';

const features = [
  { icon: Link2, title: 'All your links', detail: 'One place for everything you share' },
  { icon: QrCode, title: 'QR & NFC sharing', detail: 'Connect with a scan or tap' },
  { icon: UsersRound, title: 'Your community', detail: 'Grow your reach across Africa' },
];
export default function AfricaCountryConnectHero({ country, content }) {
  return <section className="bg-africa-paper text-africa-ink">
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 md:py-20 grid md:grid-cols-2 items-center gap-9 md:gap-10">
      <div className="max-w-xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-africa-pink">{country.flag} Baddies.Africa · {country.region}</p>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.02] mt-4">{content.headline}</h1>
        <p className="text-lg font-semibold mt-5">Create. Share. Connect.</p>
        <p className="text-africa-ink/70 leading-relaxed mt-3">{content.intro}</p>
        <div className="flex flex-wrap gap-3 mt-7"><Link to="/register" className="rounded-full bg-africa-pink px-6 py-3 text-africa-paper text-sm font-bold hover:opacity-90">Create Your Profile →</Link><Link to="/africa#explore" className="rounded-full border border-africa-ink px-6 py-3 text-sm font-bold hover:bg-africa-ink hover:text-africa-paper">Explore Africa</Link></div>
      </div>
      <div className="relative h-[370px] sm:h-[480px] md:h-[490px] rounded-2xl overflow-hidden bg-africa-ink/5"><Image src={country.image} alt={`Creator portrait representing ${country.name}`} focalPointX={0.5} focalPointY={0.2} className="w-full h-full object-cover object-top" fetchPriority="high" /><div className="absolute left-4 bottom-4 rounded-full bg-africa-paper/95 px-4 py-2 text-africa-ink text-xs font-bold shadow-lg">{country.flag} {country.name} · {country.city}</div></div>
    </div>
    <div className="border-y border-africa-ink/10"><div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 grid sm:grid-cols-3 gap-3">{features.map(({ icon: Icon, title, detail }) => <div key={title} className="flex items-center gap-3 p-2"><Icon className="w-6 h-6 text-africa-pink shrink-0" /><div><p className="font-bold text-sm">{title}</p><p className="text-xs text-africa-ink/60">{detail}</p></div></div>)}</div></div>
  </section>;
}