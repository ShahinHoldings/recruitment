import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CompanyPublicClient, { type Company } from './CompanyPublicClient';
import { supabase } from '@/lib/supabase';
import { siteImage } from '@/lib/seo';

export const revalidate = 900;

const getCompany = cache(async (slug: string) => {
  const { data } = await supabase
    .from('companies')
    .select('id,name,slug,logo_url,tagline,description,industry,type,size,founded_year,location_district,location_division,website,linkedin_url,facebook_url,is_verified,culture_tags')
    .eq('slug', slug)
    .maybeSingle<Company>();
  return data;
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompany(slug);
  if (!company) return { title: 'Company Not Found', robots: { index: false } };

  const title = `${company.name} – Company Profile`;
  const description = (company.tagline || company.description ||
    `View ${company.name} details and open job opportunities on recruitment.bd.`).slice(0, 155);
  const path = `/company/${company.slug}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: 'profile',
      images: company.logo_url ? [{ url: company.logo_url, alt: company.name }] : [siteImage],
    },
  };
}

export default async function CompanyPage({ params }: Props) {
  const { slug } = await params;
  const company = await getCompany(slug);
  if (!company) notFound();

  return <CompanyPublicClient key={company.id} company={company} />;
}
