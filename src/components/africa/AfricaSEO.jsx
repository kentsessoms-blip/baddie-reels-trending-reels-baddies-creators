import { useEffect } from "react";

const title = "Tap That Bio for Baddies in Africa | Baddies.Africa";
const description = "Discover Baddies in Africa. Create your link-in-bio profile, share socials with NFC and QR codes, and connect with African creators on Baddies.Africa.";
const AFRICAN_COUNTRIES = ['Nigeria', 'Ghana', 'Kenya', 'South Africa', 'Egypt', 'Morocco', 'Ethiopia', 'Tanzania', 'Uganda', 'Rwanda', 'Senegal', 'Côte d’Ivoire', 'Cameroon', 'Algeria', 'Tunisia', 'Libya', 'Sudan', 'Somalia', 'Mauritania', 'Mali', 'Burkina Faso', 'Niger', 'Chad', 'Democratic Republic of the Congo', 'Republic of the Congo', 'Gabon', 'Angola', 'Namibia', 'Botswana', 'Zimbabwe', 'Zambia', 'Malawi', 'Mozambique', 'Madagascar', 'Mauritius', 'Lesotho', 'Eswatini', 'The Gambia', 'Guinea', 'Sierra Leone', 'Liberia', 'Togo', 'Benin', 'Burundi', 'Djibouti', 'Eritrea', 'Sao Tome and Principe', 'Equatorial Guinea', 'Comoros', 'Seychelles', 'Guinea-Bissau', 'Central African Republic', 'South Sudan'];
const url = "https://baddietap.base44.app/africa";
const image = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/fe43d3345_generated_image.png";

export default function AfricaSEO() {
  useEffect(() => {
    const oldTitle = document.title;
    const changed = [];
    const setHead = (selector, tag, attributes) => {
      let node = document.head.querySelector(selector);
      const created = !node;
      if (!node) {
        node = document.createElement(tag);
        document.head.appendChild(node);
      }
      const previous = Object.keys(attributes).map(key => [key, node.getAttribute(key)]);
      Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
      changed.push(() => {
        if (created) node.remove();
        else previous.forEach(([key, value]) => value === null ? node.removeAttribute(key) : node.setAttribute(key, value));
      });
    };

    document.title = title;
    setHead('meta[name="description"]', 'meta', { name: 'description', content: description });
    setHead('meta[name="robots"]', 'meta', { name: 'robots', content: 'index, follow, max-image-preview:large' });
    setHead('meta[property="og:type"]', 'meta', { property: 'og:type', content: 'website' });
    setHead('meta[property="og:site_name"]', 'meta', { property: 'og:site_name', content: 'Baddies.Africa' });
    setHead('meta[property="og:locale"]', 'meta', { property: 'og:locale', content: 'en_US' });
    setHead('meta[name="twitter:card"]', 'meta', { name: 'twitter:card', content: 'summary_large_image' });
    setHead('meta[name="twitter:image:alt"]', 'meta', { name: 'twitter:image:alt', content: 'African fashion creator with Table Mountain in the background' });
    setHead('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
    setHead('meta[property="og:url"]', 'meta', { property: 'og:url', content: url });
    setHead('meta[property="og:title"]', 'meta', { property: 'og:title', content: title });
    setHead('meta[property="og:description"]', 'meta', { property: 'og:description', content: description });
    setHead('meta[property="og:image"]', 'meta', { property: 'og:image', content: image });
    setHead('meta[property="og:image:alt"]', 'meta', { property: 'og:image:alt', content: 'African fashion creator with Table Mountain in the background' });
    setHead('meta[name="twitter:title"]', 'meta', { name: 'twitter:title', content: title });
    setHead('meta[name="twitter:description"]', 'meta', { name: 'twitter:description', content: description });
    setHead('meta[name="twitter:image"]', 'meta', { name: 'twitter:image', content: image });
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url, inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'BaddieLink', url: 'https://baddietap.base44.app/' }, about: { '@type': 'Thing', name: 'Baddies in Africa, African creators and link-in-bio profiles' }, spatialCoverage: AFRICAN_COUNTRIES.map(name => ({ '@type': 'Country', name })), image });
    document.head.appendChild(script);
    return () => { document.title = oldTitle; changed.reverse().forEach(restore => restore()); script.remove(); };
  }, []);
  return null;
}