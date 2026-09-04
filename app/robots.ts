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
          '/forgot-password',
          '/notifications',
          '/subscribe',
          '/unsubscribe',
          '/profile/',
          '/login',
          '/register',
          '/post-job',
          '/search',
          '/*?*',
        ],
      },
      { userAgent: 'AhrefsBot', disallow: '/' },
      { userAgent: 'MJ12bot', disallow: '/' },
      { userAgent: 'DotBot', disallow: '/' },
      { userAgent: 'SemrushBot', disallow: '/' },
    ],
    sitemap: 'https://recruitment.bd/sitemap.xml',
    host: 'https://recruitment.bd',
  };
}
