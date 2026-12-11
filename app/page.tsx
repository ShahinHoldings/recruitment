import { fetchFeaturedJobs, fetchLatestJobs, fetchCategoryCounts, fetchLatestBlogPosts } from '@/lib/db';
import { categories } from '@/lib/mockData';
import { siteImage } from '@/lib/seo';
import type { Metadata } from 'next';
import HomeClient from './HomeClient';

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: 'recruitment.bd – Latest Job Circulars in Bangladesh | চাকরির বিজ্ঞপ্তি' },
  description: 'Find the latest government, bank, NGO, and private sector job circulars in Bangladesh. সরকারি, ব্যাংক, এনজিও ও বেসরকারি চাকরির বিজ্ঞপ্তি।',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Latest Job Circulars in Bangladesh | recruitment.bd',
    description: 'Browse government, bank, NGO, and private sector job circulars in Bangladesh.',
    url: '/',
    images: [siteImage],
  },
};

export default async function HomePage() {
  const [featuredJobs, latestJobs, categoryCounts, latestBlogPosts] = await Promise.all([
    fetchFeaturedJobs(6),
    fetchLatestJobs(12),
    fetchCategoryCounts(),
    fetchLatestBlogPosts(6),
  ]);

  const liveCategories = categories.map(c => ({ ...c, count: categoryCounts[c.slug] ?? 0 }));

  return <HomeClient featuredJobs={featuredJobs} latestJobs={latestJobs} categories={liveCategories} latestBlogPosts={latestBlogPosts} />;
}
