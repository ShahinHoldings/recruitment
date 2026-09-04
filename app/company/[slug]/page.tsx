import type { Metadata } from 'next';
import CompanyPublicClient from './CompanyPublicClient';
import { supabase } from '@/lib/supabase';

type CompanyMetadata = {
  name: string;
  tagline: string | null;
  description: string | null;
  logo_url: string | null;
};

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { data } = await supabase
    .from('companies')
    .select('name,tagline,description,logo_url')
    .eq('slug', params.slug)
    .maybeSingle<CompanyMetadata>();

  const title = data?.name ? `${data.name} – Company Profile` : 'Company Profile';
  const description = data?.description || data?.tagline || `View ${data?.name || 'company'} details and open job opportunities on recruitment.bd.`;

  return {
    title,
    description,
    alternates: { canonical: `/company/${params.slug}` },
    openGraph: {
      title,
      description,
      type: 'profile',
      ...(data?.logo_url ? { images: [{ url: data.logo_url, alt: data.name }] } : {}),
    },
  };
}

export default function CompanyPage({ params }: { params: { slug: string } }) {
  return <CompanyPublicClient />;
}
