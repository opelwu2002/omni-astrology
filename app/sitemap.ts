import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://omni-astrology.vercel.app';

  const servicePages = [
    'ziwei',
    'bazi',
    'astrology',
    'tarot',
    'life-number',
    'daily',
    'dream',
    'name',
    'auspicious-days',
    'fengshui',
    'tarot-diary',
    'wishing-wall',
    'synastry-invite',
    'reports',
    'invite',
  ];

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    ...servicePages.map((slug) => ({
      url: `${baseUrl}/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),
  ];
}
