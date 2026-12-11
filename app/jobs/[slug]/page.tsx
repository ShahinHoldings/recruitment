import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchJobBySlug, fetchRelatedJobs, fetchAllSlugs } from '@/lib/db';
import { isJobClosed } from '@/lib/jobDeadline';
import { categories } from '@/lib/mockData';
import { serializeJsonLd, siteImage, siteUrl } from '@/lib/seo';
import JobDetailClient from './JobDetailClient';

export const revalidate = 900;

const getJob = cache(fetchJobBySlug);
const employmentTypes: Record<string, string> = {
  'full-time': 'FULL_TIME',
  'part-time': 'PART_TIME',
  contract: 'CONTRACTOR',
  freelance: 'CONTRACTOR',
  internship: 'INTERN',
};

export async function generateStaticParams() {
  const slugs = await fetchAllSlugs();
  return slugs.map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) return { title: 'Job Not Found', robots: { index: false } };

  const title = `${job.title_en} at ${job.org_name}`;
  const summary = job.description?.replace(/\s+/g, ' ').trim();
  const description = summary?.slice(0, 155) ||
    `View the ${job.title_en} job circular from ${job.org_name}${job.location ? ` in ${job.location}` : ''}.`;
  const path = `/jobs/${job.slug}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, images: [siteImage] },
    twitter: { card: 'summary', title, description, images: [siteImage.url] },
  };
}

export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();
  const related = await fetchRelatedJobs(job.category, job.id, 5);
  const category = categories.find(item => item.slug === job.category);
  const url = `${siteUrl}/jobs/${job.slug}`;
  const closed = isJobClosed(job.deadline);
  const employmentType = employmentTypes[job.job_type ?? ''];

  const jobSchema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title_en,
    description: job.description,
    identifier: { '@type': 'PropertyValue', name: job.org_name, value: job.id },
    datePosted: job.posted_date,
    validThrough: `${job.deadline}T23:59:59+06:00`,
    employmentType,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.org_name,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location,
        addressCountry: 'BD',
      },
    },
    totalJobOpenings: job.vacancies > 0 ? job.vacancies : undefined,
    url,
  };

  const items = [
    { name: 'Home', item: siteUrl },
    { name: 'Jobs', item: `${siteUrl}/jobs` },
    ...(category ? [{ name: category.name_en, item: `${siteUrl}/category/${category.slug}` }] : []),
    { name: job.title_en, item: url },
  ];
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      ...item,
    })),
  };

  return (
    <>
      {!closed && job.description?.trim() && job.location?.trim() && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jobSchema) }} />
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }} />
      <JobDetailClient job={job} related={related} initiallyClosed={closed} />
    </>
  );
}
