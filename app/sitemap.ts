import type { MetadataRoute } from 'next';
import { categories } from '@/lib/mockData';
import { supabase } from '@/lib/supabase';
import { siteUrl } from '@/lib/seo';
import { todayInBangladesh } from '@/lib/jobDeadline';

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [jobs, posts, companies] = await Promise.all([
    supabase.from('jobs').select('slug,updated_at').eq('status', 'published').gte('deadline', todayInBangladesh()),
    supabase.from('blog_posts').select('slug,updated_at,published_at,canonical_url').eq('status', 'published'),
    supabase.from('companies').select('slug').eq('active', true),
  ]);

  const paths = ['', '/jobs', '/jobs-news', '/employers', '/about', '/contact', '/terms', '/privacy', '/disclaimer'];

  return [
    ...paths.map(path => ({ url: `${siteUrl}${path}` })),
    ...categories.map(category => ({ url: `${siteUrl}/category/${category.slug}` })),
    ...(companies.data ?? []).filter(company => company.slug).map(company => ({ url: siteUrl + '/company/' + company.slug })),
    ...(jobs.data ?? []).map(job => ({
      url: `${siteUrl}/jobs/${job.slug}`,
      lastModified: job.updated_at || undefined,
    })),
    ...(posts.data ?? []).flatMap(post => {
      const url = `${siteUrl}/jobs-news/${post.slug}`;
      const canonical = post.canonical_url?.trim();
      if (canonical && canonical !== url && canonical !== `/jobs-news/${post.slug}`) return [];
      return [{ url, lastModified: post.updated_at || post.published_at || undefined }];
    }),
  ];
}
