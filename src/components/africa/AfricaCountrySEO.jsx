import { useEffect } from 'react';

export default function AfricaCountrySEO({ country }) {
  useEffect(() => {
    const oldTitle = document.title;
    const title = `BaddieLink ${country.name} Edition | Creator Profiles`;
    const description = `Share your links and connect with creators in ${country.name}. Create your free BaddieLink profile and grow your audience.`;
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