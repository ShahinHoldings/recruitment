import { fetchJobsByCategory } from '@/lib/db';
import { categories } from '@/lib/mockData';
import CategoryPageClient from './CategoryPageClient';
import { notFound } from 'next/navigation';

const siteUrl = 'https://recruitment.bd';

export async function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const cat = categories.find((c) => c.slug === params.slug);
  if (!cat) return { title: 'Category Not Found' };

  return {
    title: `${cat.name_en} Circulars 2024 – Latest Vacancies | recruitment.bd`,
    description: `Find latest ${cat.name_en.toLowerCase()} circulars in Bangladesh. Updated ${cat.name_en} job vacancies, recruitment notices, and career opportunities. ${cat.name_bn} চাকরির বিজ্ঞপ্তি।`,
    keywords: [cat.name_en, cat.name_bn, 'job circular', 'vacancy', 'recruitment', 'Bangladesh', 'govt jobs', 'latest jobs', '2024', cat.slug].join(', '),
    openGraph: {
      title: `${cat.name_en} Jobs in Bangladesh – recruitment.bd`,
      description: `Latest ${cat.name_en.toLowerCase()} job circulars. Find government and private ${cat.name_en.toLowerCase()} vacancies.`,
      type: 'website',
      images: [{ url: `${siteUrl}/og-category.png`, width: 1200, height: 630 }],
    },
    alternates: { canonical: `${siteUrl}/category/${params.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const cat = categories.find((c) => c.slug === params.slug);
  if (!cat) notFound();
  const catJobs = await fetchJobsByCategory(params.slug);

  const categorySchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${cat.name_en} Jobs in Bangladesh`,
    description: cat.name_bn,
    url: `${siteUrl}/category/${params.slug}`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: catJobs.length,
      itemListElement: catJobs.slice(0, 10).map((job, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: job.title_en,
        url: `${siteUrl}/jobs/${job.slug}`,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(categorySchema) }} />
      <CategoryPageClient category={cat} jobs={catJobs} />
    </>
  );
}
