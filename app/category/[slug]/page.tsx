import { fetchJobsByCategory } from '@/lib/db';
import { categories } from '@/lib/mockData';
import CategoryPageClient from './CategoryPageClient';
import { notFound } from 'next/navigation';

const siteUrl = 'https://recruitment.bd';
const CURRENT_YEAR = new Date().getFullYear();

export const revalidate = 3600;

export async function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: 'Category Not Found' };

  const title = `${cat.name_en} Circulars ${CURRENT_YEAR} – Latest Vacancies in Bangladesh`;
  const description = `Find latest ${cat.name_en.toLowerCase()} job circulars in Bangladesh for ${CURRENT_YEAR}. Verified ${cat.name_en.toLowerCase()} vacancies, recruitment notices, and career opportunities updated daily. ${cat.name_bn} চাকরির বিজ্ঞপ্তি।`;

  return {
    title,
    description,
    keywords: `${cat.name_en}, ${cat.name_bn}, ${cat.slug}, job circular ${CURRENT_YEAR}, Bangladesh recruitment`,
    openGraph: {
      title: `${cat.name_en} Bangladesh ${CURRENT_YEAR} – recruitment.bd`,
      description,
      type: 'website',
      url: `/category/${slug}`,
      images: [{ url: `${siteUrl}/icon-512.png`, width: 512, height: 512 }],
    },
    alternates: { canonical: `${siteUrl}/category/${slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();
  const catJobs = await fetchJobsByCategory(slug);

  const categorySchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${cat.name_en} in Bangladesh ${CURRENT_YEAR}`,
    description: `Latest ${cat.name_en} job circulars and vacancies in Bangladesh.`,
    url: `${siteUrl}/category/${slug}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: catJobs.length,
      itemListElement: catJobs.slice(0, 10).map((job, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `${job.title_en} – ${job.org_name}`,
        url: `${siteUrl}/jobs/${job.slug}`,
      })),
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Jobs', item: `${siteUrl}/jobs` },
      { '@type': 'ListItem', position: 3, name: `${cat.name_en}`, item: `${siteUrl}/category/${slug}` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(categorySchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <CategoryPageClient category={cat} jobs={catJobs} />
    </>
  );
}
