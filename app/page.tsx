import { fetchFeaturedJobs, fetchLatestJobs, getJobStats, fetchCategoryCounts, fetchLatestBlogPosts } from '@/lib/db';
import { categories } from '@/lib/mockData';
import HomeClient from './HomeClient';

export const revalidate = 60;

const siteUrl = 'https://recruitment.bd';

export async function generateMetadata() {
  const stats = await getJobStats();
  return {
    title: 'recruitment.bd – Latest Job Circulars in Bangladesh | চাকরির বিজ্ঞপ্তি',
    description: `Find ${stats.total_jobs}+ latest job circulars in Bangladesh. Government jobs, Bank jobs, NGO jobs, Private sector. Updated daily. সরকারি, ব্যাংক, এনজিও, বেসরকারি চাকরি।`,
    openGraph: {
      title: 'recruitment.bd – Find Your Dream Job in Bangladesh',
      description: `${stats.total_jobs}+ job circulars. Government, Bank, NGO, Private sector jobs.`,
      images: [{ url: `${siteUrl}/og-home.png`, width: 1200, height: 630 }],
    },
    alternates: { canonical: '/' },
  };
}

export default async function HomePage() {
  const [featuredJobs, latestJobs, categoryCounts, latestBlogPosts] = await Promise.all([
    fetchFeaturedJobs(6),
    fetchLatestJobs(12),
    fetchCategoryCounts(),
    fetchLatestBlogPosts(6),
  ]);

  const liveCategories = categories.map(c => ({ ...c, count: categoryCounts[c.slug] ?? 0 }));

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'recruitment.bd',
    url: siteUrl,
    description: 'Bangladesh job portal for government, bank, NGO, and private sector jobs',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${siteUrl}/search?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };

  const orgData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'recruitment.bd',
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
    sameAs: ['https://facebook.com/recruitmentbd', 'https://linkedin.com/company/recruitmentbd'],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgData) }} />
      <HomeClient featuredJobs={featuredJobs} latestJobs={latestJobs} categories={liveCategories} latestBlogPosts={latestBlogPosts} />
    </>
  );
}
