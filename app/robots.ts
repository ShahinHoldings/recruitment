import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard',
          '/employer/',
          '/admin/',
          '/api/',
          '/cv/',
          '/reset-password',
          '/notifications',
          '/profile/*/edit',
          '/*?*',          // block query-string URLs to prevent duplicate content
        ],
      },
      { userAgent: 'Googlebot', allow: '/' },
      { userAgent: 'Bingbot', allow: '/' },
      { userAgent: 'Slurp', allow: '/' },
      // Block known bad bots
      { userAgent: 'AhrefsBot', disallow: '/' },
      { userAgent: 'MJ12bot', disallow: '/' },
      { userAgent: 'DotBot', disallow: '/' },
      { userAgent: 'SemrushBot', disallow: '/' },
    ],
    sitemap: 'https://recruitment.bd/sitemap.xml',
    host: 'https://recruitment.bd',
  };
}
