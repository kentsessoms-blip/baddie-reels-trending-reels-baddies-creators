import { useEffect } from "react";

const title = "BaddieLink Europe | Baddie.is | European Creator Profiles & Digital Sharing";
const description = "Discover creators across Europe, from Iceland and the UK to every EU member state and beyond. Create your profile and share your links with BaddieLink Europe.";
const EU_MEMBER_STATES = ['Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden'];
const OTHER_EUROPEAN_COUNTRIES = ['Albania', 'Andorra', 'Armenia', 'Azerbaijan', 'Belarus', 'Bosnia and Herzegovina', 'Georgia', 'Iceland', 'Kosovo', 'Liechtenstein', 'Moldova', 'Monaco', 'Montenegro', 'North Macedonia', 'Norway', 'Russia', 'San Marino', 'Serbia', 'Switzerland', 'Türkiye', 'Ukraine', 'United Kingdom', 'Vatican City'];
const url = "https://baddietap.base44.app/europe";
const image = "https://media.base44.com/images/public/6ab041b4a106539f0880807e/54af92b5f_generated_image.png";

export default function EuropeSEO() {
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
    setHead('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
    setHead('meta[property="og:url"]', 'meta', { property: 'og:url', content: url });
    setHead('meta[property="og:title"]', 'meta', { property: 'og:title', content: title });
    setHead('meta[property="og:description"]', 'meta', { property: 'og:description', content: description });
    setHead('meta[property="og:image"]', 'meta', { property: 'og:image', content: image });
    setHead('meta[property="og:image:alt"]', 'meta', { property: 'og:image:alt', content: 'European creator in Paris for BaddieLink Europe' });
    setHead('meta[name="twitter:title"]', 'meta', { name: 'twitter:title', content: title });
    setHead('meta[name="twitter:description"]', 'meta', { name: 'twitter:description', content: description });
    setHead('meta[name="twitter:image"]', 'meta', { name: 'twitter:image', content: image });
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url, inLanguage: 'en', isPartOf: { '@type': 'WebSite', name: 'BaddieLink', url: 'https://baddietap.base44.app/' }, about: { '@type': 'Thing', name: 'European creator profiles and digital sharing' }, spatialCoverage: [...EU_MEMBER_STATES, ...OTHER_EUROPEAN_COUNTRIES].map(name => ({ '@type': 'Country', name })), image });
    document.head.appendChild(script);
    return () => { document.title = oldTitle; changed.reverse().forEach(restore => restore()); script.remove(); };
  }, []);
  return null;
}