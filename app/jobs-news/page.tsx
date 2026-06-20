import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Newspaper, Clock, User, Eye, ArrowRight, Rss,
  TrendingUp, BookOpen, Bell, ChevronRight, Tag, Calendar,
  Flame, Bookmark,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AdUnit from '@/components/AdUnit';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Jobs News – Latest Job Circulars & Career Updates | recruitment.bd',
  description: 'Latest job circulars, exam notices, admit cards, and career news from Bangladesh. সর্বশেষ চাকরির সংবাদ ও নিয়োগ বিজ্ঞপ্তি।',
};

export const revalidate = 60;

async function getBlogPosts() {
  const { data } = await supabase
    .from('blog_posts')
    .select('id,slug,title,title_bn,excerpt,author_name,category,cover_image,view_count,tags,created_at,published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  return data || [];
}

function readingTime(content?: string): number {
  if (!content) return 1;
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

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

const quickLinks = [
  { href: '/jobs', label: 'Browse All Jobs' },
  { href: '/category/govt-jobs', label: 'Government Jobs' },
  { href: '/category/bank-jobs', label: 'Bank Jobs' },
  { href: '/category/ngo-jobs', label: 'NGO Jobs' },
  { href: '/register', label: 'Create Free Account' },
  { href: '/post-job', label: 'Post a Job' },
];

export default async function JobsNewsPage() {
  const posts = await getBlogPosts();

  const categorySet = new Set(posts.map(p => p.category as string).filter(Boolean));
  const categories = Array.from(categorySet);

  const featuredPost = posts[0] || null;
  const trendingPosts = posts.slice(1, 4);
  const restPosts = posts.slice(4);

  const tagCount: Record<string, number> = {};
  posts.forEach(p => {
    const tags: string[] = Array.isArray(p.tags) ? p.tags : [];
    tags.forEach(t => { tagCount[t] = (tagCount[t] || 0) + 1; });
  });
  const popularTags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([t]) => t);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#006A4E] via-[#005040] to-[#003830] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Newspaper className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-300 text-sm font-bold uppercase tracking-wider">Jobs News</span>
              <span className="w-2 h-2 rounded-full bg-[#F42A41] animate-pulse" />
              <span className="text-green-200 text-sm">Live Updates</span>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-3">
            চাকরির সংবাদ <span className="text-green-300 font-bengali">&amp; Career News</span>
          </h1>
          <p className="text-green-100 text-sm sm:text-base max-w-2xl leading-relaxed mb-6">
            Latest job circulars, exam schedules, admit cards, result notices, and career guidance — updated daily.
          </p>

          {/* Stats strip */}
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2 text-sm text-green-200">
              <Newspaper className="w-4 h-4" />
              <span><strong className="text-white">{posts.length}</strong> articles</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-green-200">
              <Tag className="w-4 h-4" />
              <span><strong className="text-white">{categories.length}</strong> categories</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-green-200">
              <Eye className="w-4 h-4" />
              <span><strong className="text-white">{posts.reduce((s, p) => s + (p.view_count || 0), 0).toLocaleString()}</strong> total reads</span>
            </div>
          </div>

          {/* Category pills */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-6">
              {categories.map(cat => (
                <span key={cat} className="text-xs bg-white/10 hover:bg-white/20 transition-colors text-white px-3 py-1.5 rounded-full font-medium border border-white/10 cursor-default">
                  {cat}
                </span>
              ))}
            </div>
          )}
        </div>
        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <path d="M0 40L60 34C120 28 240 16 360 12C480 8 600 12 720 16C840 20 960 24 1080 24C1200 24 1320 20 1380 18L1440 16V40H0Z" fill="#F8F9FA" className="dark:fill-gray-950" />
          </svg>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-[#006A4E] transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-800 dark:text-gray-200 font-medium">Jobs News</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1">
        {posts.length === 0 ? (
          /* Empty state */
          <div className="text-center py-24">
            <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-5">
              <Newspaper className="w-10 h-10 text-gray-300" />
            </div>
            <h2 className="text-xl font-bold text-gray-600 dark:text-gray-400 mb-2">No articles yet</h2>
            <p className="text-gray-400 mb-6">We're working on great content. Check back soon!</p>
            <Link href="/jobs" className="inline-flex items-center gap-2 bg-[#006A4E] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#005040] transition-colors">
              Browse Jobs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-3 lg:gap-8 xl:gap-10">

            {/* ── Main Content ── */}
            <div className="lg:col-span-2 space-y-10">

              {/* Featured Hero Post */}
              {featuredPost && (
                <section>
                  <div className="flex items-center gap-2 mb-5">
                    <Flame className="w-4 h-4 text-[#F42A41]" />
                    <span className="text-xs font-bold text-[#F42A41] uppercase tracking-wider">Featured Story</span>
                  </div>
                  <Link href={`/jobs-news/${featuredPost.slug}`} className="group block">
                    <article className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-2xl hover:shadow-gray-200/60 dark:hover:shadow-black/30 hover:border-[#006A4E]/20 transition-all duration-300">
                      <div className="relative aspect-[16/7] overflow-hidden bg-gray-100 dark:bg-gray-800">
                        {featuredPost.cover_image ? (
                          <img
                            src={featuredPost.cover_image}
                            alt={featuredPost.title as string}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#006A4E]/10 via-[#006A4E]/5 to-transparent">
                            <Newspaper className="w-20 h-20 text-[#006A4E]/15" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                        {featuredPost.category && (
                          <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg ${categoryColor(featuredPost.category as string)}`}>
                            {featuredPost.category as string}
                          </span>
                        )}
                        <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {readingTime()} min read
                        </span>
                      </div>
                      <div className="p-6 sm:p-8">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white group-hover:text-[#006A4E] transition-colors line-clamp-2 leading-tight mb-3">
                          {featuredPost.title as string}
                        </h2>
                        {featuredPost.title_bn && (
                          <p className="font-bengali text-gray-500 dark:text-gray-400 text-sm mb-3 line-clamp-1">{featuredPost.title_bn as string}</p>
                        )}
                        {featuredPost.excerpt && (
                          <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed line-clamp-3 mb-5">{featuredPost.excerpt as string}</p>
                        )}
                        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                          <div className="flex items-center gap-4 text-xs text-gray-400">
                            {featuredPost.author_name && (
                              <span className="flex items-center gap-1.5">
                                <div className="w-5 h-5 rounded-full bg-[#006A4E]/15 flex items-center justify-center">
                                  <User className="w-3 h-3 text-[#006A4E]" />
                                </div>
                                <span className="font-medium text-gray-600 dark:text-gray-300">{featuredPost.author_name as string}</span>
                              </span>
                            )}
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date((featuredPost.published_at || featuredPost.created_at) as string).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Eye className="w-3.5 h-3.5" /> {(featuredPost.view_count || 0).toLocaleString()} views
                            </span>
                          </div>
                          <span className="flex items-center gap-1.5 text-[#006A4E] font-bold text-sm group-hover:gap-2.5 transition-all">
                            Read full story <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                </section>
              )}

              {/* Trending — 3 posts in a row */}
              {trendingPosts.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-5">
                    <TrendingUp className="w-4 h-4 text-[#006A4E]" />
                    <span className="text-xs font-bold text-[#006A4E] uppercase tracking-wider">Trending Now</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {trendingPosts.map((post, idx) => (
                      <Link key={post.id as string} href={`/jobs-news/${post.slug}`} className="group">
                        <article className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-lg hover:border-[#006A4E]/20 transition-all duration-300 h-full flex flex-col">
                          <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
                            {post.cover_image ? (
                              <img src={post.cover_image as string} alt={post.title as string} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-[#006A4E]/8 to-gray-100 dark:to-gray-800 flex items-center justify-center">
                                <Newspaper className="w-8 h-8 text-gray-300" />
                              </div>
                            )}
                            <div className="absolute top-2 left-2 w-6 h-6 rounded-full bg-[#F42A41] text-white text-xs font-black flex items-center justify-center shadow-md">
                              {idx + 2}
                            </div>
                          </div>
                          <div className="p-4 flex flex-col flex-1">
                            {post.category && (
                              <span className={`self-start text-[10px] font-bold px-2 py-0.5 rounded-full mb-2 ${categoryColor(post.category as string)}`}>
                                {post.category as string}
                              </span>
                            )}
                            <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-[#006A4E] transition-colors line-clamp-3 text-sm leading-snug flex-1">
                              {post.title as string}
                            </h3>
                            <div className="flex items-center gap-2 mt-3 text-[11px] text-gray-400">
                              <Clock className="w-3 h-3" />
                              {new Date((post.published_at || post.created_at) as string).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                              <span className="ml-auto flex items-center gap-1"><Eye className="w-3 h-3" /> {post.view_count || 0}</span>
                            </div>
                          </div>
                        </article>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Ad — between trending and article list */}
              <div className="py-2">
                <AdUnit slot="4567890123" format="horizontal" className="min-h-[90px]" />
              </div>

              {/* All Articles Grid */}
              {restPosts.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-1 bg-[#006A4E] rounded-full" />
                      <span className="text-xs font-bold text-[#006A4E] uppercase tracking-wider">Latest Articles</span>
                    </div>
                    <span className="text-xs text-gray-400">{restPosts.length} articles</span>
                  </div>
                  <div className="space-y-4">
                    {restPosts.map(post => {
                      const publishedAt = (post.published_at || post.created_at) as string;
                      const postTags: string[] = Array.isArray(post.tags) ? post.tags.slice(0, 2) : [];
                      return (
                        <Link key={post.id as string} href={`/jobs-news/${post.slug}`} className="group block">
                          <article className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 sm:p-5 hover:shadow-lg hover:border-[#006A4E]/20 transition-all duration-300 flex gap-4 sm:gap-5">
                            {/* Thumbnail */}
                            <div className="w-24 h-24 sm:w-32 sm:h-28 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                              {post.cover_image ? (
                                <img src={post.cover_image as string} alt={post.title as string} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#006A4E]/8 to-gray-100 dark:to-gray-800">
                                  <Newspaper className="w-7 h-7 text-gray-300" />
                                </div>
                              )}
                            </div>
                            {/* Content */}
                            <div className="flex-1 min-w-0 flex flex-col">
                              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                {post.category && (
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${categoryColor(post.category as string)}`}>
                                    {post.category as string}
                                  </span>
                                )}
                                {postTags.map(tag => (
                                  <span key={tag} className="text-[10px] text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">#{tag}</span>
                                ))}
                              </div>
                              <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-[#006A4E] transition-colors line-clamp-2 text-sm sm:text-base leading-snug flex-1">
                                {post.title as string}
                              </h3>
                              {post.excerpt && (
                                <p className="hidden sm:block text-xs text-gray-500 mt-1 line-clamp-1">{post.excerpt as string}</p>
                              )}
                              <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                                {post.author_name && (
                                  <span className="flex items-center gap-1 font-medium text-gray-500">
                                    <User className="w-3 h-3" /> {post.author_name as string}
                                  </span>
                                )}
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </span>
                                <span className="hidden sm:flex items-center gap-1">
                                  <Eye className="w-3 h-3" /> {(post.view_count as number || 0).toLocaleString()}
                                </span>
                                <span className="ml-auto flex items-center gap-1 text-[#006A4E] font-semibold group-hover:gap-1.5 transition-all">
                                  Read <ArrowRight className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </article>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* ── Sidebar ── */}
            <aside className="mt-10 lg:mt-0 space-y-6">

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

              {/* Sidebar Ad */}
              <AdUnit slot="1234567890" format="rectangle" style={{ minHeight: '250px' }} />

              {/* Categories */}
              {categories.length > 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                    <BookOpen className="w-4 h-4 text-[#006A4E]" />
                    <h3 className="font-bold text-gray-800 dark:text-white text-sm">Browse Categories</h3>
                  </div>
                  <div className="space-y-1">
                    {categories.map(cat => {
                      const count = posts.filter(p => p.category === cat).length;
                      return (
                        <div key={cat} className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-default group">
                          <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-[#006A4E] transition-colors font-medium">{cat}</span>
                          <span className="text-xs bg-[#006A4E]/10 text-[#006A4E] font-bold px-2.5 py-0.5 rounded-full">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent Posts mini list */}
              {posts.length > 1 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                    <Bookmark className="w-4 h-4 text-[#006A4E]" />
                    <h3 className="font-bold text-gray-800 dark:text-white text-sm">Recent Posts</h3>
                  </div>
                  <div className="space-y-3">
                    {posts.slice(0, 5).map((p, i) => (
                      <Link key={p.id as string} href={`/jobs-news/${p.slug}`} className="flex gap-3 group">
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                          {p.cover_image ? (
                            <img src={p.cover_image as string} alt={p.title as string} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-[#006A4E]/8">
                              <span className="text-lg font-black text-[#006A4E]/30">{i + 1}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-[#006A4E] transition-colors leading-snug">
                            {p.title as string}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date((p.published_at || p.created_at) as string).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <Link href="/jobs-news" className="flex items-center justify-center gap-1.5 text-xs text-[#006A4E] font-bold mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 hover:underline">
                    View all articles <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              {/* Popular Tags */}
              {popularTags.length > 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                    <Tag className="w-4 h-4 text-[#006A4E]" />
                    <h3 className="font-bold text-gray-800 dark:text-white text-sm">Popular Tags</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {popularTags.map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1.5 rounded-full hover:bg-[#006A4E]/10 hover:text-[#006A4E] transition-colors cursor-default font-medium">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Links */}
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

              {/* RSS */}
              <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/30 rounded-2xl p-5 flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-orange-500 flex items-center justify-center shrink-0 shadow-lg shadow-orange-500/20">
                  <Rss className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">Subscribe via RSS</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Stay updated with all new posts</p>
                </div>
              </div>

            </aside>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
