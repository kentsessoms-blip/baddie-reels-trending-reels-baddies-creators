import { useEffect } from 'react';

export default function CaliforniaSEO() {
  useEffect(() => {
    const title = 'Baddies of California | One Profile for California Creators';
    const description = 'Create your BaddieLink and connect with creators across Los Angeles, San Francisco, San Diego, Oakland and Sacramento. Share your socials, content and business by link, QR or NFC card.';
    const url = 'https://baddietap.base44.app/california';
    const image = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/88a35d345_generated_image.png';
    const oldTitle = document.title;
    const restore = [];
    const set = (selector, tag, attrs) => {
      let node = document.head.querySelector(selector);
      const created = !node;
      if (!node) { node = document.createElement(tag); document.head.appendChild(node); }
      const previous = Object.keys(attrs).map(key => [key, node.getAttribute(key)]);
      Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
      restore.push(() => { if (created) node.remove(); else previous.forEach(([key, value]) => value === null ? node.removeAttribute(key) : node.setAttribute(key, value)); });
    };
    document.title = title;
    set('meta[name="description"]', 'meta', { name: 'description', content: description });
    set('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
    set('meta[property="og:url"]', 'meta', { property: 'og:url', content: url });
    set('meta[property="og:title"]', 'meta', { property: 'og:title', content: title });
    set('meta[property="og:description"]', 'meta', { property: 'og:description', content: description });
    set('meta[property="og:image"]', 'meta', { property: 'og:image', content: image });
    set('meta[name="twitter:title"]', 'meta', { name: 'twitter:title', content: title });
    set('meta[name="twitter:description"]', 'meta', { name: 'twitter:description', content: description });
    set('meta[name="twitter:image"]', 'meta', { name: 'twitter:image', content: image });
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url, image, spatialCoverage: { '@type': 'State', name: 'California', containsPlace: ['Los Angeles', 'San Francisco', 'San Diego', 'Oakland', 'Sacramento'].map(name => ({ '@type': 'City', name: `${name}, California` })) } });
    document.head.appendChild(script);
    return () => { document.title = oldTitle; restore.reverse().forEach(fn => fn()); script.remove(); };
  }, []);
  return null;
}