import { Metadata } from 'next';
import SearchClient from './SearchClient';

export const metadata: Metadata = {
  title: 'Search Jobs – Find Your Dream Job',
  description: 'Search for jobs across Bangladesh. Find government, bank, NGO, and private sector jobs by keyword, location, or category. চাকরি খুঁজুন।',
  keywords: 'job search, find jobs, search jobs Bangladesh, job finder, career search',
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return <SearchClient />;
}
