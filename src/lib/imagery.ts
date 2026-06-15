/**
 * Centralized wedding planner image library. Replace any URL here to update
 * the public site without hunting through components.
 */
export const imagery = {
  hero: {
    primary:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=80',
    side1:
      'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=900&q=80',
    side2:
      'https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&w=900&q=80',
  },
  about: {
    portrait:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80',
    detail:
      'https://images.unsplash.com/photo-1612538498488-2eaeef0e1c93?auto=format&fit=crop&w=900&q=80',
  },
  story: {
    moodboard:
      'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80',
    timeline:
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
    setup:
      'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
  },
  bookingAside:
    'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
  process: [
    'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
  ],
};

/**
 * Fallback image used for a service when its name does not match a known
 * keyword. Service-specific imagery is picked by keyword in resolveServiceImage.
 */
const serviceImageFallback =
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80';

const serviceImageMap: { keywords: string[]; url: string }[] = [
  {
    keywords: ['consult', 'discovery'],
    url: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['full', 'service', 'planning'],
    url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['design', 'style', 'styling', 'aesthetic'],
    url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['vendor', 'coordination', 'coordinate'],
    url: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['day-of', 'day of', 'month-of', 'month of'],
    url: 'https://images.unsplash.com/photo-1525772764200-be829a350797?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['elope', 'intimate', 'micro'],
    url: 'https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['floral', 'flower', 'bouquet'],
    url: 'https://images.unsplash.com/photo-1561128290-006dc4827214?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['stationery', 'invitation', 'paper'],
    url: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=1200&q=80',
  },
];

export function resolveServiceImage(name: string): string {
  const n = name.toLowerCase();
  for (const entry of serviceImageMap) {
    if (entry.keywords.some((k) => n.includes(k))) return entry.url;
  }
  return serviceImageFallback;
}
