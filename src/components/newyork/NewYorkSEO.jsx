import { useEffect } from 'react';

export default function NewYorkSEO() {
  useEffect(() => {
    const title = 'Baddie New York | One Tap. One Profile. All Your Links';
    const description = 'Explore Baddie New York creators in Manhattan, Brooklyn, Queens, the Bronx and Staten Island. Share your socials, content and business with one BaddieLink.';
    const url = 'https://baddietap.base44.app/new-york';
    const image = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/0990b565b_baddietapnewyork.png';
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
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url, image, spatialCoverage: { '@type': 'City', name: 'New York City, New York', containsPlace: ['Manhattan', 'Brooklyn', 'Queens', 'The Bronx', 'Staten Island'].map(name => ({ '@type': 'Place', name: `${name}, New York City` })) } });
    document.head.appendChild(script);
    return () => { document.title = oldTitle; restore.reverse().forEach(fn => fn()); script.remove(); };
  }, []);
  return null;
}