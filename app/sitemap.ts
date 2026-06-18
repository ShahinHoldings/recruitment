import { MetadataRoute } from 'next';
import { fetchAllSlugs } from '@/lib/db';
import { categories } from '@/lib/mockData';
import { supabase } from '@/lib/supabase';

const siteUrl = 'https://recruitment.bd';

async function fetchBlogSlugs(): Promise<{ slug: string; published_at: string }[]> {
  const { data } = await supabase
    .from('blog_posts')
    .select('slug,published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  return data || [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, blogPosts] = await Promise.all([fetchAllSlugs(), fetchBlogSlugs()]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/jobs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${siteUrl}/jobs-news`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/search`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/post-job`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/register`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${siteUrl}/login`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/privacy`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map(c => ({
    url: `${siteUrl}/category/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const jobPages: MetadataRoute.Sitemap = slugs.map(slug => ({
    url: `${siteUrl}/jobs/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const blogPages: MetadataRoute.Sitemap = blogPosts.map(post => ({
    url: `${siteUrl}/jobs-news/${post.slug}`,
    lastModified: post.published_at ? new Date(post.published_at) : new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticPages, ...categoryPages, ...jobPages, ...blogPages];
}
