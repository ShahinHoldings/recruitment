import { notFound } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Newspaper, Clock, User, Eye, ChevronRight, Tag,
  ArrowRight, Share2, Bell, TrendingUp, BookOpen, Facebook,
  Twitter, Linkedin, Copy,
} from 'lucide-react';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

async function getPost(slug: string) {
  const { data } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();
  return data;
}

async function getRelated(category: string, currentId: string) {
  const { data } = await supabase
    .from('blog_posts')
    .select('id,slug,title,excerpt,category,cover_image,created_at,published_at,view_count')
    .eq('status', 'published')
    .eq('category', category)
    .neq('id', currentId)
    .limit(5);
  return data || [];
}

async function getRecentPosts(currentId: string) {
  const { data } = await supabase
    .from('blog_posts')
    .select('id,slug,title,category,cover_image,created_at,published_at')
    .eq('status', 'published')
    .neq('id', currentId)
    .order('published_at', { ascending: false })
    .limit(5);
  return data || [];
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: 'Post Not Found' };
  return {
    title: post.meta_title || post.title,
    description: post.meta_description || post.excerpt,
    keywords: post.meta_keywords || undefined,
    alternates: post.canonical_url ? { canonical: post.canonical_url } : undefined,
    openGraph: {
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt,
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
  };
}

export async function generateStaticParams() {
  const { data } = await supabase.from('blog_posts').select('slug').eq('status', 'published');
  return (data || []).map(p => ({ slug: p.slug }));
}

const quickLinks = [
  { href: '/jobs', label: 'Browse All Jobs' },
  { href: '/category/govt-jobs', label: 'Government Jobs' },
  { href: '/category/bank-jobs', label: 'Bank Jobs' },
  { href: '/category/ngo-jobs', label: 'NGO Jobs' },
  { href: '/register', label: 'Create Free Account' },
];

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const [related, recentPosts] = await Promise.all([
    getRelated(post.category || '', post.id),
    getRecentPosts(post.id),
  ]);

  await supabase.from('blog_posts').update({ view_count: (post.view_count || 0) + 1 }).eq('id', post.id);

  const tags: string[] = Array.isArray(post.tags) ? post.tags : [];
  const publishedAt = post.published_at || post.created_at;

  const sidebarPosts = related.length > 0 ? related : recentPosts;
  const sidebarTitle = related.length > 0 ? 'Related Posts' : 'Recent Posts';

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || '',
    image: post.cover_image ? [post.cover_image] : [],
    datePublished: publishedAt,
    dateModified: post.updated_at || publishedAt,
    author: { '@type': 'Person', name: post.author_name || 'recruitment.bd Editorial' },
    publisher: {
      '@type': 'Organization',
      name: 'recruitment.bd',
      logo: { '@type': 'ImageObject', url: 'https://recruitment.bd/logo.png' },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `https://recruitment.bd/jobs-news/${post.slug}` },
    keywords: Array.isArray(post.tags) ? post.tags.join(', ') : '',
    articleSection: post.category || 'Career',
    inLanguage: 'en-BD',
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://recruitment.bd' },
      { '@type': 'ListItem', position: 2, name: 'Jobs News', item: 'https://recruitment.bd/jobs-news' },
      { '@type': 'ListItem', position: 3, name: post.title, item: `https://recruitment.bd/jobs-news/${post.slug}` },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      {/* Article + Breadcrumb JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <Navbar />

      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 text-xs text-gray-500 flex-wrap">
          <Link href="/" className="hover:text-[#006A4E] transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3 shrink-0" />
          <Link href="/jobs-news" className="hover:text-[#006A4E] transition-colors">Jobs News</Link>
          <ChevronRight className="w-3 h-3 shrink-0" />
          {post.category && (
            <>
              <span className="text-[#006A4E] font-medium">{post.category}</span>
              <ChevronRight className="w-3 h-3 shrink-0" />
            </>
          )}
          <span className="text-gray-700 dark:text-gray-300 truncate max-w-[200px] sm:max-w-sm">{post.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 w-full">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">

          {/* Article */}
          <article className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
              {/* Cover image */}
              {post.cover_image && (
                <div className="aspect-[16/7] overflow-hidden">
                  <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="p-5 sm:p-8">
                {/* Category badge */}
                {post.category && (
                  <span className="inline-block bg-[#006A4E]/10 text-[#006A4E] text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-wide">
                    {post.category}
                  </span>
                )}

                {/* Title */}
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white leading-tight">
                  {post.title}
                </h1>

                {/* Meta row */}
                <div className="flex flex-wrap items-center gap-4 mt-4 pb-4 border-b border-gray-100 dark:border-gray-800 text-sm text-gray-500">
                  {post.author_name && (
                    <span className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-full bg-[#006A4E]/10 flex items-center justify-center">
                        <User className="w-3.5 h-3.5 text-[#006A4E]" />
                      </div>
                      <span className="font-medium text-gray-700 dark:text-gray-300">{post.author_name}</span>
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-gray-400" />
                    {new Date(publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-gray-400" /> {post.view_count || 0} views
                  </span>
                </div>

                {/* Excerpt */}
                {post.excerpt && (
                  <div className="mt-5 p-4 bg-[#006A4E]/5 border-l-4 border-[#006A4E] rounded-r-xl">
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed italic">{post.excerpt}</p>
                  </div>
                )}

                {/* Body */}
                <div
                  className="mt-6 post-body"
                  dangerouslySetInnerHTML={{ __html: post.content || '' }}
                />

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-2">
                    <Tag className="w-4 h-4 text-gray-400 shrink-0" />
                    {tags.map((tag: string) => (
                      <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1.5 rounded-full hover:bg-[#006A4E]/10 hover:text-[#006A4E] transition-colors cursor-default">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Share bar */}
                <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">Share this post</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://recruitment.bd/jobs-news/${post.slug}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                      >
                        <Facebook className="w-3.5 h-3.5" /> Facebook
                      </a>
                      <a
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`https://recruitment.bd/jobs-news/${post.slug}`)}&text=${encodeURIComponent(post.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600 transition-colors"
                      >
                        <Twitter className="w-3.5 h-3.5" /> Twitter
                      </a>
                      <a
                        href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(`https://recruitment.bd/jobs-news/${post.slug}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-colors"
                      >
                        <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                      </a>
                    </div>
                  </div>
                </div>

                {/* Back link */}
                <div className="mt-6">
                  <Link href="/jobs-news" className="inline-flex items-center gap-2 text-sm font-semibold text-[#006A4E] hover:underline">
                    ← Back to Jobs News
                  </Link>
                </div>
              </div>
            </div>

            {/* Related posts (below article on mobile) */}
            {sidebarPosts.length > 0 && (
              <div className="mt-8 lg:hidden">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-6 h-1 bg-[#006A4E] rounded-full" />
                  <h3 className="font-bold text-gray-800 dark:text-white">{sidebarTitle}</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sidebarPosts.slice(0, 4).map(p => (
                    <Link key={p.id} href={`/jobs-news/${p.slug}`} className="flex gap-3 group bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-3 hover:border-[#006A4E]/20 hover:shadow-md transition-all">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                        {p.cover_image ? (
                          <img src={p.cover_image} alt={p.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Newspaper className="w-5 h-5 text-gray-300" /></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-[#006A4E] transition-colors leading-snug">{p.title}</p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(p.published_at || p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Sidebar */}
          <aside className="hidden lg:block space-y-6 mt-0">
            {/* Job alert CTA */}
            <div className="bg-gradient-to-br from-[#006A4E] to-[#004D38] rounded-2xl p-5 text-white">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3">
                <Bell className="w-5 h-5 text-yellow-300" />
              </div>
              <h3 className="font-bold text-base mb-1">Get Free Job Alerts</h3>
              <p className="text-green-200 text-xs leading-relaxed mb-4">Never miss a circular. Instant alerts via SMS &amp; email — 100% free for job seekers.</p>
              <Link href="/register" className="block w-full bg-white text-[#006A4E] text-sm font-bold text-center py-2.5 rounded-xl hover:bg-green-50 transition-colors">
                Register Free
              </Link>
            </div>

            {/* Related / Recent posts */}
            {sidebarPosts.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-4 h-4 text-[#006A4E]" />
                  <h3 className="font-bold text-gray-800 dark:text-white text-sm">{sidebarTitle}</h3>
                </div>
                <div className="space-y-4">
                  {sidebarPosts.map(p => (
                    <Link key={p.id} href={`/jobs-news/${p.slug}`} className="flex gap-3 group">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                        {p.cover_image ? (
                          <img src={p.cover_image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Newspaper className="w-5 h-5 text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-[#006A4E] transition-colors leading-snug">{p.title}</p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(p.published_at || p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link href="/jobs-news" className="flex items-center gap-1.5 text-sm text-[#006A4E] font-semibold mt-5 pt-4 border-t border-gray-100 dark:border-gray-800 hover:underline">
                  View all posts <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Quick links */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-[#006A4E]" />
                <h3 className="font-bold text-gray-800 dark:text-white text-sm">Quick Links</h3>
              </div>
              <div className="space-y-1">
                {quickLinks.map(link => (
                  <Link key={link.href} href={link.href} className="flex items-center gap-2 py-1.5 px-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:text-[#006A4E] hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" /> {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="w-4 h-4 text-[#006A4E]" />
                  <h3 className="font-bold text-gray-800 dark:text-white text-sm">Tags</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full hover:bg-[#006A4E]/10 hover:text-[#006A4E] transition-colors cursor-default">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}
