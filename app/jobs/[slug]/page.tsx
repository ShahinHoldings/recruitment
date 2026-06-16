import { fetchJobBySlug, fetchRelatedJobs, fetchAllSlugs } from '@/lib/db';
import JobDetailClient from './JobDetailClient';
import { notFound } from 'next/navigation';

const siteUrl = 'https://recruitment.bd';

export async function generateStaticParams() {
  const slugs = await fetchAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const job = await fetchJobBySlug(params.slug);
  if (!job) return { title: 'Job Not Found', description: 'This job listing does not exist or has been removed.' };

  const salaryStr = job.salary_min && job.salary_max ? `৳${job.salary_min.toLocaleString()}-৳${job.salary_max.toLocaleString()}` : 'Negotiable';
  const locationStr = job.location || 'Bangladesh';
  const description = `${job.title_en} at ${job.org_name}. Salary: ${salaryStr}. Location: ${locationStr}. Apply before ${job.deadline ? new Date(job.deadline).toLocaleDateString('en-BD') : 'deadline'}. ${job.description?.slice(0, 100) || ''}`;

  return {
    title: `${job.title_en} at ${job.org_name} – Apply Now`,
    description,
    keywords: [job.title_en, job.org_name, job.category, job.location, 'job circular', 'recruitment', 'vacancy', 'Bangladesh jobs', job.title_bn].filter(Boolean).join(', '),
    openGraph: {
      title: `${job.title_en} — ${job.org_name} | recruitment.bd`,
      description,
      type: 'article',
      publishedTime: job.posted_date,
      authors: [job.org_name],
      images: [{ url: `${siteUrl}/og-job.png`, width: 1200, height: 630, alt: job.title_en }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${job.title_en} at ${job.org_name}`,
      description,
    },
    alternates: { canonical: `${siteUrl}/jobs/${params.slug}` },
  };
}

export default async function JobDetailPage({ params }: { params: { slug: string } }) {
  const job = await fetchJobBySlug(params.slug);
  if (!job) notFound();
  const related = await fetchRelatedJobs(job.category, job.id, 4);

  const jobSchema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title_en,
    alternateName: job.title_bn,
    description: job.description,
    identifier: { '@type': 'PropertyValue', name: 'Job ID', value: job.id },
    datePosted: job.posted_date,
    validThrough: job.deadline,
    employmentType: job.org_type === 'govt' ? 'FULL_TIME' : 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization',
      name: job.org_name,
      alternateName: job.org_name_bn,
      sameAs: siteUrl,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location,
        addressCountry: 'BD',
      },
    },
    baseSalary: job.salary_min && job.salary_max ? {
      '@type': 'MonetaryAmount',
      currency: 'BDT',
      value: {
        '@type': 'QuantitativeValue',
        minValue: job.salary_min,
        maxValue: job.salary_max,
        unitText: 'MONTH',
      },
    } : undefined,
    applicantLocationRequirements: { '@type': 'Country', name: 'Bangladesh' },
    industry: job.category,
    url: `${siteUrl}/jobs/${params.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema) }} />
      <JobDetailClient job={job} related={related} />
    </>
  );
}
