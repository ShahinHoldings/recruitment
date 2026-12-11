import type { Metadata } from 'next';
import EmployersClient, { type Company } from './EmployersClient';
import { supabase } from '@/lib/supabase';
import { siteImage } from '@/lib/seo';

export const revalidate = 900;

export const metadata: Metadata = {
  title: 'Know the Employers — Top Companies in Bangladesh',
  description:
    "Discover Bangladesh's top employers — BRAC, Grameen Bank, bKash, Bangladesh Bank, Robi Axiata and more. Learn about their work culture, size, and open positions.",
  alternates: { canonical: '/employers' },
  openGraph: {
    title: 'Know the Employers — Top Companies in Bangladesh',
    description:
      "Discover Bangladesh's top employers and learn about their work culture, size, and open positions.",
    type: 'website',
    url: '/employers',
    images: [siteImage],
  },
};

export default async function EmployersPage() {
  const { data } = await supabase
    .from('companies')
    .select('id,name,name_bn,slug,org_type,website,logo_color,logo_initials,district,description,is_verified,industry,type,size,founded_year,location_district,location_division,tagline,culture_tags,profile_views')
    .eq('active', true)
    .order('is_verified', { ascending: false })
    .order('created_at', { ascending: false })
    .returns<Company[]>();

  return <EmployersClient initialCompanies={data ?? []} />;
}
