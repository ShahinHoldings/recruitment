import { notFound } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Newspaper, Clock, User, Eye, ChevronRight, Tag,
  ArrowRight, Bell, TrendingUp, BookOpen,
  Calendar, Share2, ArrowLeft, Bookmark, FileText, Globe, ExternalLink, Download,
} from 'lucide-react';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AdUnit from '@/components/AdUnit';

export const revalidate = 60;
export const dynamicParams = true;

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
    .select('id,slug,title,category,cover_image,created_at,published_at,view_count')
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
    title: (post.meta_title || post.title) + ' | recruitment.bd',
    description: post.meta_description || post.excerpt,
    keywords: post.meta_keywords || undefined,
    alternates: post.canonical_url ? { canonical: post.canonical_url } : undefined,
    openGraph: {
      title: post.meta_title || post.title,
      description: post.meta_description || post.excerpt,
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
      type: 'article',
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

const CATEGORY_COLORS: Record<string, string> = {
  'job circular': 'bg-green-100 text-green-700',
  'exam notice': 'bg-blue-100 text-blue-700',
  'admit card': 'bg-orange-100 text-orange-700',
  'result': 'bg-purple-100 text-purple-700',
  'career tips': 'bg-teal-100 text-teal-700',
  'news': 'bg-gray-100 text-gray-700',
  'education': 'bg-red-100 text-red-700',
};

function categoryColor(cat: string) {
  return CATEGORY_COLORS[cat?.toLowerCase()] || 'bg-[#006A4E]/10 text-[#006A4E]';
}

function readingTime(content?: string): number {
  if (!content) return 1;
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const [related, recentPosts] = await Promise.all([
    getRelated(post.category || '', post.id),
    getRecentPosts(post.id),
  ]);

  // Increment view count via RPC function (fire-and-forget)
  supabase.rpc('increment_blog_view_count', { post_id: post.id });

  const tags: string[] = Array.isArray(post.tags) ? post.tags : [];
  const publishedAt = post.published_at || post.created_at;
  const sidebarPosts = related.length > 0 ? related : recentPosts;
  const sidebarTitle = related.length > 0 ? 'Related Articles' : 'Recent Articles';
  const mins = readingTime(post.content);
  const postUrl = `https://recruitment.bd/jobs-news/${post.slug}`;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    description: post.excerpt || '',
    image: post.cover_image ? [{ '@type': 'ImageObject', url: post.cover_image, width: 1200, height: 630 }] : [],
    datePublished: publishedAt,
    dateModified: post.updated_at || publishedAt,
    author: {
      '@type': 'Organization',
      name: post.author_name || 'recruitment.bd Editorial',
      url: 'https://recruitment.bd',
    },
    publisher: {
      '@type': 'Organization',
      name: 'recruitment.bd',
      url: 'https://recruitment.bd',
      logo: { '@type': 'ImageObject', url: 'https://recruitment.bd/logo.png', width: 600, height: 60 },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
    url: postUrl,
    keywords: Array.isArray(post.tags) ? post.tags.join(', ') : (post.meta_keywords || ''),
    articleSection: post.category || 'Career',
    inLanguage: 'en-BD',
    isAccessibleForFree: true,
    ...(post.circular_pdf ? { associatedMedia: { '@type': 'MediaObject', contentUrl: post.circular_pdf, encodingFormat: 'application/pdf' } } : {}),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://recruitment.bd' },
      { '@type': 'ListItem', position: 2, name: 'Jobs News', item: 'https://recruitment.bd/jobs-news' },
      { '@type': 'ListItem', position: 3, name: post.title, item: postUrl },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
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
              <span className={`font-semibold px-2 py-0.5 rounded-full text-[11px] ${categoryColor(post.category)}`}>
                {post.category}
              </span>
              <ChevronRight className="w-3 h-3 shrink-0" />
            </>
          )}
          <span className="text-gray-700 dark:text-gray-300 truncate max-w-[200px] sm:max-w-xs">{post.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex-1 w-full">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8 xl:gap-10">

          {/* ── Article ── */}
          <article className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">

              {/* Cover Image */}
              {post.cover_image && (
                <div className="aspect-[16/7] overflow-hidden relative">
                  <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  {post.category && (
                    <span className={`absolute bottom-4 left-4 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg ${categoryColor(post.category)}`}>
                      {post.category}
                    </span>
                  )}
                  <span className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {mins} min read
                  </span>
                </div>
              )}

              <div className="p-5 sm:p-8">
                {/* Category badge (if no cover) */}
                {!post.cover_image && post.category && (
                  <span className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full mb-4 ${categoryColor(post.category)}`}>
                    {post.category}
                  </span>
                )}

                {/* Title */}
                <h1 className="text-2xl sm:text-3xl lg:text-[2rem] font-extrabold text-gray-900 dark:text-white leading-tight mt-3">
                  {post.title}
                </h1>
                {post.title_bn && (
                  <p className="font-bengali text-gray-500 dark:text-gray-400 mt-2 text-base">{post.title_bn}</p>
                )}

                {/* Meta row */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-5 pb-5 border-b border-gray-100 dark:border-gray-800">
                  {post.author_name && (
                    <span className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#006A4E] flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {(post.author_name as string)[0]?.toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{post.author_name}</span>
                    </span>
                  )}
                  <span className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {new Date(publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Eye className="w-4 h-4 text-gray-400" />
                    {(post.view_count || 0).toLocaleString()} views
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Clock className="w-4 h-4 text-gray-400" />
                    {mins} min read
                  </span>
                </div>

                {/* Excerpt */}
                {post.excerpt && (
                  <div className="mt-5 p-4 bg-[#006A4E]/5 border-l-4 border-[#006A4E] rounded-r-xl">
                    <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base leading-relaxed italic">{post.excerpt}</p>
                  </div>
                )}

                {/* Action Buttons: Apply Online, Official Website, Download PDF */}
                {(post.apply_online_url || post.official_website || post.circular_pdf) && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    {post.apply_online_url && (
                      <a
                        href={post.apply_online_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#006A4E] text-white text-sm font-bold hover:bg-[#005040] transition-colors shadow-lg shadow-[#006A4E]/20 hover:shadow-[#006A4E]/30"
                      >
                        <ExternalLink className="w-4 h-4" /> Apply Online
                      </a>
                    )}
                    {post.official_website && (
                      <a
                        href={post.official_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
                      >
                        <Globe className="w-4 h-4" /> Official Website
                      </a>
                    )}
                    {post.circular_pdf && (
                      <a
                        href={post.circular_pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20"
                      >
                        <Download className="w-4 h-4" /> Download PDF
                      </a>
                    )}
                  </div>
                )}

                {/* Official Circular PDF Viewer */}
                {post.circular_pdf && (
                  <div className="mt-6">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-7 h-7 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-red-600" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-base">Official Circular</h3>
                      <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 px-2 py-0.5 rounded-full font-semibold">PDF</span>
                    </div>
                    <div className="rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm">
                      <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5" /> Official Job Circular Document
                        </span>
                        <a
                          href={post.circular_pdf}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-[#006A4E] flex items-center gap-1 hover:underline"
                        >
                          <Download className="w-3.5 h-3.5" /> Download
                        </a>
                      </div>
                      <iframe
                        src={`${post.circular_pdf}#toolbar=0&navpanes=0&scrollbar=0`}
                        className="w-full"
                        style={{ height: '700px' }}
                        title="Official Circular PDF"
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                      <FileText className="w-3 h-3" /> Can&apos;t view? <a href={post.circular_pdf} target="_blank" rel="noopener noreferrer" className="text-[#006A4E] hover:underline font-medium">Open PDF directly</a>
                    </p>
                  </div>
                )}

                {/* Body */}
                <div
                  className="mt-6 post-body"
                  dangerouslySetInnerHTML={{ __html: post.content || '<p class="text-gray-400">Content coming soon...</p>' }}
                />

                {/* In-article Ad */}
                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                  <AdUnit slot="9876543210" format="auto" style={{ minHeight: '100px' }} />
                </div>

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <Tag className="w-4 h-4 text-gray-400 shrink-0" />
                      <span className="text-xs font-semibold text-gray-500 mr-1">Tags:</span>
                      {tags.map((tag: string) => (
                        <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1.5 rounded-full hover:bg-[#006A4E]/10 hover:text-[#006A4E] transition-colors cursor-default font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Share */}
                <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Share this article:</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] text-white text-xs font-bold hover:bg-[#166FE5] transition-colors shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                        Facebook
                      </a>
                      <a
                        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(post.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white text-xs font-bold hover:bg-gray-900 transition-colors shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                        X (Twitter)
                      </a>
                      <a
                        href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(postUrl)}&title=${encodeURIComponent(post.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#095CB5] transition-colors shadow-sm"
                      >
                        <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                        LinkedIn
                      </a>
                    </div>
                  </div>
                </div>

                {/* Back link */}
                <div className="mt-6">
                  <Link href="/jobs-news" className="inline-flex items-center gap-2 text-sm font-semibold text-[#006A4E] hover:underline bg-[#006A4E]/5 px-4 py-2 rounded-xl transition-colors hover:bg-[#006A4E]/10">
                    <ArrowLeft className="w-4 h-4" /> Back to Jobs News
                  </Link>
                </div>
              </div>
            </div>

            {/* Related posts on mobile */}
            {sidebarPosts.length > 0 && (
              <div className="mt-8 lg:hidden">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-1 bg-[#006A4E] rounded-full" />
                  <h3 className="font-bold text-gray-800 dark:text-white">{sidebarTitle}</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sidebarPosts.slice(0, 4).map(p => (
                    <Link key={p.id} href={`/jobs-news/${p.slug}`} className="flex gap-3 group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-3.5 hover:border-[#006A4E]/20 hover:shadow-md transition-all">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                        {p.cover_image ? (
                          <img src={p.cover_image} alt={p.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[#006A4E]/8">
                            <Newspaper className="w-5 h-5 text-[#006A4E]/30" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-[#006A4E] transition-colors leading-snug">{p.title}</p>
                        <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(p.published_at || p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* ── Sidebar ── */}
          <aside className="hidden lg:block space-y-6">

            {/* Apply / PDF quick actions */}
            {(post.apply_online_url || post.official_website || post.circular_pdf) && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 space-y-2.5">
                <h3 className="font-bold text-gray-800 dark:text-white text-sm pb-3 border-b border-gray-100 dark:border-gray-800">Quick Actions</h3>
                {post.apply_online_url && (
                  <a
                    href={post.apply_online_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 w-full px-4 py-3 rounded-xl bg-[#006A4E] text-white text-sm font-bold hover:bg-[#005040] transition-colors shadow-md shadow-[#006A4E]/20"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>Apply Online</span>
                  </a>
                )}
                {post.circular_pdf && (
                  <a
                    href={post.circular_pdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 w-full px-4 py-3 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 transition-colors shadow-md shadow-red-600/20"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Download Circular PDF</span>
                  </a>
                )}
                {post.official_website && (
                  <a
                    href={post.official_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 w-full px-4 py-3 rounded-xl border border-blue-200 dark:border-blue-900/40 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 text-sm font-bold hover:bg-blue-100 dark:hover:bg-blue-950/40 transition-colors"
                  >
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>Official Website</span>
                  </a>
                )}
              </div>
            )}

            {/* Job Alert CTA */}
            <div className="bg-gradient-to-br from-[#006A4E] to-[#004D38] rounded-2xl p-5 text-white relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 rounded-full bg-white/5 translate-x-8 -translate-y-8 pointer-events-none" />
              <div className="relative">
                <div className="w-11 h-11 rounded-xl bg-yellow-400/20 flex items-center justify-center mb-3">
                  <Bell className="w-5 h-5 text-yellow-300" />
                </div>
                <h3 className="font-bold text-base mb-1">Get Free Job Alerts</h3>
                <p className="text-green-200 text-xs leading-relaxed mb-4">Never miss a circular. Instant SMS &amp; email alerts — 100% free for job seekers.</p>
                <Link href="/register" className="block w-full bg-white text-[#006A4E] text-sm font-bold text-center py-2.5 rounded-xl hover:bg-green-50 transition-colors shadow-lg">
                  Register Free →
                </Link>
              </div>
            </div>

            {/* Related / Recent posts */}
            {sidebarPosts.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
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
                          <div className="w-full h-full flex items-center justify-center bg-[#006A4E]/8">
                            <Newspaper className="w-5 h-5 text-[#006A4E]/30" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-[#006A4E] transition-colors leading-snug">{p.title}</p>
                        <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-400">
                          <Calendar className="w-3 h-3" />
                          {new Date(p.published_at || p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          <span className="flex items-center gap-0.5 ml-auto"><Eye className="w-3 h-3" /> {p.view_count || 0}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link href="/jobs-news" className="flex items-center gap-1.5 text-xs text-[#006A4E] font-bold mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 hover:underline">
                  View all articles <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Quick links */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                <TrendingUp className="w-4 h-4 text-[#006A4E]" />
                <h3 className="font-bold text-gray-800 dark:text-white text-sm">Quick Links</h3>
              </div>
              <div className="space-y-0.5">
                {quickLinks.map(link => (
                  <Link key={link.href} href={link.href} className="flex items-center gap-2 py-2 px-3 rounded-xl text-sm text-gray-600 dark:text-gray-400 hover:text-[#006A4E] hover:bg-[#006A4E]/5 transition-colors font-medium">
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#006A4E]" /> {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                  <Tag className="w-4 h-4 text-[#006A4E]" />
                  <h3 className="font-bold text-gray-800 dark:text-white text-sm">Article Tags</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1.5 rounded-full hover:bg-[#006A4E]/10 hover:text-[#006A4E] transition-colors cursor-default font-medium">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Bookmark CTA */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20 border border-orange-200 dark:border-orange-900/30 rounded-2xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-orange-500 flex items-center justify-center shrink-0 shadow-lg shadow-orange-500/20">
                  <Bookmark className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">Save for Later</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Bookmark jobs &amp; articles in your dashboard</p>
                </div>
              </div>
              <Link href="/register" className="block mt-4 text-center text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline">
                Create Free Account →
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <Footer />
    </div>
  );
}
