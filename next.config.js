/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      { protocol: 'https', hostname: 'images.pexels.com' },
      { protocol: 'https', hostname: '*.pexels.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', '@supabase/supabase-js'],
  },

  // ── WordPress migration redirects ──────────────────────────────────────────
  // Old WP URL patterns → new Next.js routes (308 = permanent)
  async redirects() {
    return [
      // WP /?p=123 and /?page_id=123
      { source: '/', has: [{ type: 'query', key: 'p' }], destination: '/jobs', permanent: true },

      // WP feed URLs
      { source: '/feed', destination: '/jobs-news', permanent: true },
      { source: '/feed/', destination: '/jobs-news', permanent: true },
      { source: '/feed/:type', destination: '/jobs-news', permanent: true },

      // WP category URLs → new category slugs
      { source: '/category/government-jobs', destination: '/category/govt-jobs', permanent: true },
      { source: '/category/government-job', destination: '/category/govt-jobs', permanent: true },
      { source: '/category/government', destination: '/category/govt-jobs', permanent: true },
      { source: '/category/sarkari-chakri', destination: '/category/govt-jobs', permanent: true },
      { source: '/category/bank-job', destination: '/category/bank-jobs', permanent: true },
      { source: '/category/bank', destination: '/category/bank-jobs', permanent: true },
      { source: '/category/banking', destination: '/category/bank-jobs', permanent: true },
      { source: '/category/ngo', destination: '/category/ngo-jobs', permanent: true },
      { source: '/category/ngo-job', destination: '/category/ngo-jobs', permanent: true },
      { source: '/category/private', destination: '/category/private-jobs', permanent: true },
      { source: '/category/private-job', destination: '/category/private-jobs', permanent: true },
      { source: '/category/it', destination: '/category/it-jobs', permanent: true },
      { source: '/category/it-job', destination: '/category/it-jobs', permanent: true },
      { source: '/category/health', destination: '/category/health-jobs', permanent: true },
      { source: '/category/defence', destination: '/category/defence-jobs', permanent: true },
      { source: '/category/defense', destination: '/category/defence-jobs', permanent: true },
      { source: '/category/teaching', destination: '/category/teaching-jobs', permanent: true },
      { source: '/category/teacher', destination: '/category/teaching-jobs', permanent: true },

      // WP tag URLs
      { source: '/tag/:tag', destination: '/search?q=:tag', permanent: true },

      // WP author pages
      { source: '/author/:author', destination: '/jobs-news', permanent: true },

      // WP date-based archives
      { source: '/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug', destination: '/jobs-news/:slug', permanent: true },
      { source: '/:year(\\d{4})/:month(\\d{2})/:slug', destination: '/jobs-news/:slug', permanent: true },
      { source: '/:year(\\d{4})/:month(\\d{2})', destination: '/jobs-news', permanent: true },
      { source: '/:year(\\d{4})', destination: '/jobs-news', permanent: true },

      // WP page URLs that are now routes
      { source: '/home', destination: '/', permanent: true },
      { source: '/job-list', destination: '/jobs', permanent: true },
      { source: '/job-listing', destination: '/jobs', permanent: true },
      { source: '/job-listings', destination: '/jobs', permanent: true },
      { source: '/all-jobs', destination: '/jobs', permanent: true },
      { source: '/latest-jobs', destination: '/jobs', permanent: true },
      { source: '/new-jobs', destination: '/jobs', permanent: true },
      { source: '/job-circular', destination: '/jobs', permanent: true },
      { source: '/job-circulars', destination: '/jobs', permanent: true },
      { source: '/chakri', destination: '/jobs', permanent: true },
      { source: '/news', destination: '/jobs-news', permanent: true },
      { source: '/blog', destination: '/jobs-news', permanent: true },
      { source: '/career-tips', destination: '/jobs-news', permanent: true },
      { source: '/career-advice', destination: '/jobs-news', permanent: true },
      { source: '/about-us', destination: '/about', permanent: true },
      { source: '/contact-us', destination: '/contact', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms-and-conditions', destination: '/terms', permanent: true },
      { source: '/terms-of-service', destination: '/terms', permanent: true },
      { source: '/submit-job', destination: '/post-job', permanent: true },
      { source: '/post-a-job', destination: '/post-job', permanent: true },

      // WP admin / login pages
      { source: '/wp-admin', destination: '/admin/login', permanent: true },
      { source: '/wp-admin/:path*', destination: '/admin/login', permanent: true },
      { source: '/wp-login.php', destination: '/login', permanent: true },
      { source: '/wordpress/:path*', destination: '/', permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png|ico|woff|woff2)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/:section(admin|employer|dashboard|cv|profile|blue-collar|notifications|subscribe|unsubscribe|login|register|forgot-password|reset-password|post-job|search)/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
