import './globals.css';
import type { Metadata } from 'next';
import { LanguageProvider } from '@/lib/LanguageContext';
import { ThemeProvider } from 'next-themes';
import CookieConsent from '@/components/CookieConsent';

const siteUrl = 'https://recruitment.bd';

export const metadata: Metadata = {
  themeColor: '#006A4E',
  viewport: 'width=device-width, initial-scale=1',
  metadataBase: new URL(siteUrl),
  title: {
    default: 'recruitment.bd – Latest Job Circulars in Bangladesh | চাকরির বিজ্ঞপ্তি',
    template: '%s | recruitment.bd',
  },
  description: 'Bangladesh\'s #1 job portal for government, bank, NGO, and private sector jobs. Find latest job circulars, government job notifications, bank recruitment, and career opportunities. BPSC, Bangladesh Bank, Ministry jobs. বাংলাদেশের শীর্ষ চাকরি পোর্টাল — সরকারি, ব্যাংক, এনজিও ও বেসরকারি চাকরির বিজ্ঞপ্তি।',
  keywords: [
    'Bangladesh jobs', 'সরকারি চাকরি', 'govt jobs Bangladesh', 'bank jobs Bangladesh',
    'ব্যাংক চাকরি', 'NGO jobs Bangladesh', 'BPSC job circular', 'Bangladesh Bank recruitment',
    'Ministry of Bangladesh jobs', 'বেসরকারি চাকরি', 'private jobs BD', 'job circular 2025',
    'চাকরির খবর', 'job vacancy Bangladesh', 'career Bangladesh', 'recruitment BD',
    'বিসিএস চাকরি', 'sonali bank job', 'primary teacher job', 'doctor job Bangladesh',
    'IT jobs Bangladesh', 'engineering jobs BD', 'Dhaka jobs', 'Chittagong jobs',
    'Rajshahi job circular', 'Sylhet jobs', 'Khulna jobs', 'remote jobs Bangladesh',
    'freshers jobs BD', 'experienced jobs', 'part time jobs', 'full time jobs',
    'চাকরির বিজ্ঞপ্তি ২০২৫', 'BCS preparation', 'বিসিএস পরীক্ষা',
  ].join(', '),
  authors: [{ name: 'recruitment.bd', url: siteUrl }],
  creator: 'recruitment.bd',
  publisher: 'recruitment.bd',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    title: 'recruitment.bd – Latest Job Circulars in Bangladesh',
    description: 'Find government, bank, NGO, and private sector jobs in Bangladesh. Updated daily. বাংলাদেশের সেরা চাকরি পোর্টাল।',
    url: siteUrl,
    siteName: 'recruitment.bd',
    locale: 'en_BD',
    type: 'website',
    images: [{ url: `${siteUrl}/og-image.png`, width: 1200, height: 630, alt: 'recruitment.bd - Job Portal Bangladesh' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'recruitment.bd – Latest Job Circulars',
    description: 'Find the best jobs in Bangladesh. Government, Bank, NGO, Private sector.',
    images: [`${siteUrl}/og-image.png`],
    creator: '@recruitmentbd',
    site: '@recruitmentbd',
  },
  alternates: {
    canonical: siteUrl,
    languages: { 'en-BD': siteUrl, 'bn-BD': `${siteUrl}?lang=bn` },
  },
  verification: {
    google: 'google-site-verification-code',
    yandex: 'yandex-verification-code',
  },
  other: {
    'google-adsense-account': 'ca-pub-7352016699694301',
  },
  category: 'Jobs, Career, Recruitment, Employment',
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'recruitment.bd',
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  sameAs: [
    'https://www.facebook.com/recruitmentbd',
    'https://twitter.com/recruitmentbd',
    'https://www.linkedin.com/company/recruitmentbd',
    'https://www.youtube.com/@recruitmentbd',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+880-1400-001007',
    contactType: 'customer service',
    areaServed: 'BD',
    availableLanguage: ['English', 'Bengali'],
  },
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'BD',
    addressLocality: 'Dhaka',
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'recruitment.bd',
  url: siteUrl,
  description: 'Bangladesh\'s #1 job portal for government, bank, NGO, and private sector jobs.',
  inLanguage: ['en', 'bn'],
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${siteUrl}/search?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Hind+Siliguri:wght@400;500;600&display=swap" rel="stylesheet" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-MKQ3XP96ZM"></script>
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-MKQ3XP96ZM');` }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7352016699694301"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <LanguageProvider>
            <div id="main-content" role="main">
              {children}
            </div>
            <CookieConsent />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
