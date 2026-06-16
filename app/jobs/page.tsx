import { fetchAllJobs, getJobStats } from '@/lib/db';
import JobsClient from './JobsClient';
import { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const stats = await getJobStats();
  return {
    title: 'All Job Circulars in Bangladesh – Latest Vacancies',
    description: `Browse ${stats.total_jobs}+ latest job circulars in Bangladesh. Government, Bank, NGO, Private sector jobs updated daily. সরকারি, ব্যাংক, এনজিও, বেসরকারি চাকরির বিজ্ঞপ্তি।`,
    keywords: 'all jobs Bangladesh, job circulars, vacancies, recruitment, govt jobs, bank jobs, NGO jobs, private jobs, BD jobs',
    openGraph: {
      title: `${stats.total_jobs}+ Job Circulars in Bangladesh`,
      description: 'Find government, bank, NGO, and private sector jobs across all 64 districts.',
    },
    alternates: { canonical: 'https://recruitment.bd/jobs' },
  };
}

export default async function JobsPage() {
  const allJobs = await fetchAllJobs();
  return <JobsClient initialJobs={allJobs} />;
}
