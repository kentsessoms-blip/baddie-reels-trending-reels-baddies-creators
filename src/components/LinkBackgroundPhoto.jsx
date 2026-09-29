import React from 'react';
import { Image } from '@/components/ui/image';

export default function LinkBackgroundPhoto({ src }) {
  if (!src) return null;
  return <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]">
    <Image src={src} alt="" className="h-full w-full object-cover" />
    <span className="absolute inset-0 bg-black/60" />
  </span>;
}