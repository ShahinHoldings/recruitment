import { fetchAllJobs } from '@/lib/db';
import { siteImage } from '@/lib/seo';
import JobsClient from './JobsClient';
import { Metadata } from 'next';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'All Job Circulars in Bangladesh – Latest Vacancies',
  description: 'Browse current government, bank, NGO, and private sector job circulars in Bangladesh. সরকারি, ব্যাংক, এনজিও ও বেসরকারি চাকরির বিজ্ঞপ্তি।',
  alternates: { canonical: '/jobs' },
  openGraph: {
    title: 'Job Circulars in Bangladesh',
    description: 'Find government, bank, NGO, and private sector jobs across all 64 districts.',
    url: '/jobs',
    images: [siteImage],
  },
};

export default async function JobsPage() {
  const allJobs = await fetchAllJobs();
  return <JobsClient initialJobs={allJobs} />;
}
