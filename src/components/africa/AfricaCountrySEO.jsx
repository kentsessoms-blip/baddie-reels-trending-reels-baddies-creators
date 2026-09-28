import { useEffect } from 'react';

export default function AfricaCountrySEO({ country }) {
  useEffect(() => {
    const oldTitle = document.title;
    const connectPage = ['south-africa', 'nigeria', 'kenya'].includes(country.slug);
    const title = connectPage ? `Baddies.Africa ${country.name} | Africa Connect Creator Profiles` : `BaddieLink ${country.name} Edition | Creator Profiles`;
    const description = connectPage ? `Create your Baddies.Africa profile in ${country.name}. Share your links, connect with creators and grow your audience from ${country.city} and beyond.` : `Share your links and connect with creators in ${country.name}. Create your free BaddieLink profile and grow your audience.`;
    const previous = document.querySelector('meta[name="description"]')?.getAttribute('content');
    let meta = document.querySelector('meta[name="description"]');
    const created = !meta;
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    meta.content = description;
    const oldCanonical = document.querySelector('link[rel="canonical"]');
    const oldHref = oldCanonical?.getAttribute('href');
    const canonical = oldCanonical || document.createElement('link');
    if (!oldCanonical) { canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = `https://baddietap.base44.app/${country.slug}`;
    document.title = title;
    return () => {
      document.title = oldTitle;
      if (created) meta.remove(); else if (previous === null) meta.removeAttribute('content'); else meta.content = previous;
      if (!oldCanonical) canonical.remove(); else if (oldHref === null) canonical.removeAttribute('href'); else canonical.href = oldHref;
    };
  }, [country]);
  return null;
}