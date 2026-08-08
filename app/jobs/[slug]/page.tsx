import { fetchJobBySlug, fetchRelatedJobs, fetchAllSlugs } from '@/lib/db';
import JobDetailClient from './JobDetailClient';
import { notFound } from 'next/navigation';

const siteUrl = 'https://recruitment.bd';

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await fetchAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const job = await fetchJobBySlug(params.slug);
  if (!job) return { title: 'Job Not Found', description: 'This job listing does not exist or has been removed.' };

  const salaryStr = job.salary_min && job.salary_max
    ? `৳${job.salary_min.toLocaleString()}–৳${job.salary_max.toLocaleString()}/month`
    : 'Negotiable';
  const deadlineStr = job.deadline
    ? new Date(job.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'See details';
  const vacancyStr = job.vacancies > 0 ? `${job.vacancies} vacancies` : '';

  const title = `${job.title_en} – ${job.org_name} | ${salaryStr} | Apply by ${deadlineStr} | recruitment.bd`;
  const description = `${job.org_name} is recruiting ${vacancyStr ? vacancyStr + ' for' : 'for'} ${job.title_en}. ${job.location ? 'Location: ' + job.location + '.' : ''} Salary: ${salaryStr}. Application deadline: ${deadlineStr}. ${job.description?.slice(0, 100) || ''}`.trim();

  return {
    title,
    description,
    keywords: [job.title_en, job.org_name, job.category, job.location, 'job circular 2026', 'Bangladesh jobs'].filter(Boolean).join(', '),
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
  const related = await fetchRelatedJobs(job.category, job.id, 5);

  const salaryStr = job.salary_min && job.salary_max
    ? `৳${job.salary_min.toLocaleString()} – ৳${job.salary_max.toLocaleString()}`
    : 'Negotiable';

  const jobSchema = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title_en,
    alternateName: job.title_bn,
    description: job.description,
    identifier: { '@type': 'PropertyValue', name: 'Job ID', value: job.slug },
    datePosted: job.posted_date,
    validThrough: job.deadline,
    employmentType: 'FULL_TIME',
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
        addressLocality: job.location || 'Bangladesh',
        addressCountry: 'BD',
      },
    },
    ...(job.salary_min && job.salary_max ? {
      baseSalary: {
        '@type': 'MonetaryAmount',
        currency: 'BDT',
        value: {
          '@type': 'QuantitativeValue',
          minValue: job.salary_min,
          maxValue: job.salary_max,
          unitText: 'MONTH',
        },
      },
    } : {}),
    totalJobOpenings: job.vacancies,
    applicantLocationRequirements: { '@type': 'Country', name: 'Bangladesh' },
    industry: job.category,
    url: `${siteUrl}/jobs/${params.slug}`,
    educationRequirements: job.requirements?.education,
    experienceRequirements: job.requirements?.experience,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${siteUrl}/jobs` },
      { '@type': 'ListItem', position: 3, name: (job.org_type || 'Organization').toUpperCase() + ' Jobs', item: `${siteUrl}/category/${job.category}` },
      { '@type': 'ListItem', position: 4, name: job.title_en, item: `${siteUrl}/jobs/${params.slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {/* SSR key-info table — visible to crawlers & AI bots even without JS */}
      <div className="sr-only" aria-hidden="true">
        <table>
          <caption>Job Summary: {job.title_en}</caption>
          <tbody>
            <tr><th>Post Name</th><td>{job.title_en}</td></tr>
            <tr><th>Organization</th><td>{job.org_name}</td></tr>
            <tr><th>Vacancies</th><td>{job.vacancies}</td></tr>
            <tr><th>Salary Range</th><td>{salaryStr}</td></tr>
            <tr><th>Application Deadline</th><td>{job.deadline}</td></tr>
            <tr><th>Job Location</th><td>{job.location || 'Bangladesh'}</td></tr>
            <tr><th>Employment Type</th><td>Full-time</td></tr>
            <tr><th>Category</th><td>{job.category}</td></tr>
          </tbody>
        </table>
      </div>
      <JobDetailClient job={job} related={related} />
    </>
  );
}
