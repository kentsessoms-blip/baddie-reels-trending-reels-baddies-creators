import { launchCountries } from '@/components/africa/countryData';

const base = 'https://media.base44.com/images/public/6ab041b4a106539f0880807e/';
const scenic = {
  'south-africa': 'd349f92d6_generated_image.png', nigeria: '8e093ea8a_generated_image.png',
  ghana: 'c0c4ce2dc_generated_image.png', kenya: '286d4c2fd_generated_image.png',
  tanzania: '20264fd1c_generated_image.png', uganda: 'ec936f607_generated_image.png',
  morocco: '7c53bb0cb_generated_image.png', egypt: '566cf9287_generated_image.png',
};
export const destinationCards = [
  ...launchCountries.map(country => ({ ...country, scenicImage: base + scenic[country.slug], available: true })),
  { name: 'Morocco', slug: 'morocco', flag: '🇲🇦', scenicImage: base + scenic.morocco, available: false },
  { name: 'Egypt', slug: 'egypt', flag: '🇪🇬', scenicImage: base + scenic.egypt, available: false },
];