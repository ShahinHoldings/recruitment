import { Metadata } from 'next';
import AboutClient from './AboutClient';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About recruitment.bd – Our Mission & Team',
  description: 'recruitment.bd is Bangladesh\'s most trusted job portal connecting job seekers with government, bank, NGO, and private sector opportunities across all 64 districts. বাংলাদেশের সবচেয়ে বিশ্বস্ত চাকরি পোর্টাল।',
  keywords: 'about recruitment.bd, job portal Bangladesh, career portal, recruitment platform, BD jobs, job site',
  openGraph: {
    title: 'About recruitment.bd – Our Mission',
    description: 'Learn about our mission to connect Bangladeshi job seekers with career opportunities.',
  },
};

export default function AboutPage() {
  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'recruitment.bd',
    url: 'https://recruitment.bd',
    logo: 'https://recruitment.bd/icon-512.png',
    description: 'Bangladesh job portal for government, bank, NGO, and private sector jobs',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'care@recruitment.bd',
      telephone: '+880 1400-001007',
    },
    sameAs: [
      'https://facebook.com/recruitmentbd',
      'https://linkedin.com/company/recruitmentbd',
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
      <AboutClient />
    </>
  );
}
