import { useEffect } from 'react';

const pageTitle = 'Baddie Florida | Creators, BaddieLink, NFC & Events';
const seoTitle = 'Baddie Florida | Connect with Florida Creators & Baddie Events';
const floridaDescription = 'Discover Baddie Florida. Create your BaddieLink, connect with Florida creators, share your profile with NFC and QR, and discover Baddie events in Miami, Orlando, Tampa and across Florida.';
const image = 'https://baddietap.base44.app/images/florida-hero-no-store-badges.png';

export default function FloridaSEO({ city }) {
  useEffect(() => {
    const title = city ? `Baddie ${city.name} | Florida Creators & BaddieLink` : seoTitle;
    const description = city ? `Discover Baddie ${city.name}. ${city.intro}` : floridaDescription;
    const url = `https://baddietap.base44.app/florida${city ? `/${city.slug}` : ''}`;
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
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': city ? 'WebPage' : 'CollectionPage', name: city ? title : pageTitle, description, url, image, spatialCoverage: city ? { '@type': 'Place', name: `${city.name}, Florida` } : [{ '@type': 'Place', name: 'Miami, Florida' }, { '@type': 'Place', name: 'Orlando, Florida' }, { '@type': 'Place', name: 'Tampa, Florida' }] });
    document.head.appendChild(script);
    return () => { document.title = oldTitle; restore.reverse().forEach(fn => fn()); script.remove(); };
  }, [city]);
  return null;
}