export const site = {
  name: 'Baro Academy',
  shortName: 'Baro',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  email: 'info@baroacademy.so',
  supportEmail: 'support@baroacademy.so',
  phone: '+252 61 234 5678',
  whatsapp: '252612345678',
  address: 'Makka Al-Mukarama Road, Hodan District, Mogadishu, Somalia',
  social: {
    facebook: 'https://facebook.com/baroacademy',
    twitter: 'https://twitter.com/baroacademy',
    youtube: 'https://youtube.com/@baroacademy',
    linkedin: 'https://linkedin.com/company/baroacademy',
  },
};

export function whatsappLink(message = 'Salaan, waxaan rabaa macluumaad ku saabsan koorsooyinka.'): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}
