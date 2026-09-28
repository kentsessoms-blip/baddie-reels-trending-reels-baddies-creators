import React from 'react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';

export default function AfricaReferenceFooter() {
  return <footer className="text-africa-paper bg-africa-ink">
    <div className="relative min-h-60 flex items-center overflow-hidden"><Image src="https://media.base44.com/images/public/6ab041b4a106539f0880807e/67bfd1150_generated_image.png" alt="African savannah at sunset" className="absolute inset-0 w-full h-full object-cover" loading="lazy" /><div className="absolute inset-0 bg-africa-ink/40" /><div className="relative max-w-7xl w-full mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 py-10"><div><p className="text-4xl sm:text-5xl font-black drop-shadow-lg">Baddies.<span className="text-africa-pink">Africa</span></p><p className="font-serif italic text-xl sm:text-2xl drop-shadow-lg">One Tap. A Whole Continent.</p></div><Link to="/register" className="rounded-full bg-africa-pink text-africa-paper font-bold px-7 py-3 text-sm hover:opacity-90">Join Now →</Link></div></div>
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-wrap justify-between gap-4 text-xs"><p>© 2026 Baddies.Africa</p><nav aria-label="Footer links" className="flex flex-wrap gap-5"><Link to="/africa#regions" className="hover:text-africa-pink">Countries</Link><Link to="/pricing" className="hover:text-africa-pink">Pricing</Link><Link to="/privacy-policy" className="hover:text-africa-pink">Privacy</Link><Link to="/terms-of-use" className="hover:text-africa-pink">Terms</Link></nav></div>
  </footer>;
}