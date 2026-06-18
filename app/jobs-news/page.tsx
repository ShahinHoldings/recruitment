import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Newspaper, Clock, User, Eye, ArrowRight, Rss,
  TrendingUp, BookOpen, Bell, ChevronRight, Tag,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Jobs News – Latest Job Circulars & Career Updates',
  description: 'Latest job circulars, exam notices, admit cards, and career news from Bangladesh. সর্বশেষ চাকরির সংবাদ।',
};

async function getBlogPosts() {
  const { data } = await supabase
    .from('blog_posts')
    .select('id,slug,title,excerpt,author_name,category,cover_image,view_count,tags,created_at,published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  return data || [];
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
  const restPosts = posts.slice(1);

  // Collect all tags for the tag cloud
  const tagCount: Record<string, number> = {};
  posts.forEach(p => {
    const tags: string[] = Array.isArray(p.tags) ? p.tags : [];
    tags.forEach(t => { tagCount[t] = (tagCount[t] || 0) + 1; });
  });
  const popularTags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([t]) => t);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Page hero */}
      <div className="bg-gradient-to-br from-[#006A4E] via-[#005040] to-[#003830] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Newspaper className="w-5 h-5 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-300 text-sm font-semibold uppercase tracking-wider">Jobs News</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#F42A41] animate-pulse" />
              <span className="text-green-200 text-sm">Live Updates</span>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-2">
            চাকরির সংবাদ <span className="text-green-300">&amp; Career News</span>
          </h1>
          <p className="text-green-100 text-sm sm:text-base max-w-2xl">
            Latest job circulars, exam schedules, admit cards, result notices, and career guidance from across Bangladesh.
          </p>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-5">
              {categories.map(cat => (
                <span key={cat} className="text-xs bg-white/10 hover:bg-white/20 transition-colors text-white px-3 py-1 rounded-full font-medium cursor-default">
                  {cat}
                </span>
              ))}
            </div>
          )}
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
          <div className="text-center py-24">
            <Newspaper className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-400">No posts yet</h2>
            <p className="text-gray-400 mt-1">Check back soon for the latest job news.</p>
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-3 lg:gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Featured post */}
              {featuredPost && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-6 h-1 bg-[#F42A41] rounded-full" />
                    <span className="text-xs font-semibold text-[#F42A41] uppercase tracking-wider">Featured</span>
                  </div>
                  <Link href={`/jobs-news/${featuredPost.slug}`}>
                    <article className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-xl hover:border-[#006A4E]/20 transition-all duration-300">
                      <div className="relative aspect-[16/7] overflow-hidden bg-gray-100 dark:bg-gray-800">
                        {featuredPost.cover_image ? (
                          <img src={featuredPost.cover_image} alt={featuredPost.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#006A4E]/10 to-[#006A4E]/5">
                            <Newspaper className="w-16 h-16 text-[#006A4E]/20" />
                          </div>
                        )}
                        {featuredPost.category && (
                          <span className="absolute top-4 left-4 bg-[#006A4E] text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                            {featuredPost.category}
                          </span>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      </div>
                      <div className="p-6">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white group-hover:text-[#006A4E] transition-colors line-clamp-2 leading-tight">
                          {featuredPost.title}
                        </h2>
                        {featuredPost.excerpt && (
                          <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm leading-relaxed line-clamp-3">{featuredPost.excerpt}</p>
                        )}
                        <div className="flex items-center justify-between mt-5">
                          <div className="flex items-center gap-4 text-xs text-gray-400">
                            {featuredPost.author_name && (
                              <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {featuredPost.author_name}</span>
                            )}
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {new Date((featuredPost.published_at || featuredPost.created_at) as string).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </span>
                            <span className="flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> {featuredPost.view_count || 0}</span>
                          </div>
                          <span className="flex items-center gap-1 text-[#006A4E] font-semibold text-sm group-hover:gap-2 transition-all">
                            Read more <ArrowRight className="w-4 h-4" />
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                </div>
              )}

              {/* Rest of posts grid */}
              {restPosts.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-6 h-1 bg-[#006A4E] rounded-full" />
                    <span className="text-xs font-semibold text-[#006A4E] uppercase tracking-wider">Latest Articles</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {restPosts.map(post => {
                      const publishedAt = (post.published_at || post.created_at) as string;
                      return (
                        <Link key={post.id as string} href={`/jobs-news/${post.slug}`}>
                          <article className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-lg hover:border-[#006A4E]/20 transition-all duration-300 h-full flex flex-col">
                            <div className="relative aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-gray-800">
                              {(post.cover_image as string) ? (
                                <img src={post.cover_image as string} alt={post.title as string} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#006A4E]/5 to-gray-100 dark:to-gray-800">
                                  <Newspaper className="w-10 h-10 text-gray-300" />
                                </div>
                              )}
                              {(post.category as string) && (
                                <span className="absolute top-3 left-3 bg-[#006A4E] text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                                  {post.category as string}
                                </span>
                              )}
                            </div>
                            <div className="p-4 flex flex-col flex-1">
                              <h2 className="font-bold text-gray-900 dark:text-white group-hover:text-[#006A4E] transition-colors line-clamp-2 text-sm sm:text-base leading-snug flex-1">
                                {post.title as string}
                              </h2>
                              {(post.excerpt as string) && (
                                <p className="text-gray-500 text-xs mt-1.5 line-clamp-2">{post.excerpt as string}</p>
                              )}
                              <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                                <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {(post.view_count as number) || 0}</span>
                              </div>
                            </div>
                          </article>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="mt-10 lg:mt-0 space-y-6">
              {/* Newsletter CTA */}
              <div className="bg-gradient-to-br from-[#006A4E] to-[#004D38] rounded-2xl p-5 text-white">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3">
                  <Bell className="w-5 h-5 text-yellow-300" />
                </div>
                <h3 className="font-bold text-base mb-1">Get Job Alerts</h3>
                <p className="text-green-200 text-xs leading-relaxed mb-4">Never miss a job circular. Create a free account and get instant SMS &amp; email alerts.</p>
                <Link href="/register" className="block w-full bg-white text-[#006A4E] text-sm font-bold text-center py-2.5 rounded-xl hover:bg-green-50 transition-colors">
                  Register Free
                </Link>
              </div>

              {/* Categories */}
              {categories.length > 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-4 h-4 text-[#006A4E]" />
                    <h3 className="font-bold text-gray-800 dark:text-white text-sm">Categories</h3>
                  </div>
                  <div className="space-y-1">
                    {categories.map(cat => {
                      const count = posts.filter(p => p.category === cat).length;
                      return (
                        <div key={cat} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-default group">
                          <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-[#006A4E] transition-colors">{cat}</span>
                          <span className="text-xs bg-[#006A4E]/10 text-[#006A4E] font-semibold px-2 py-0.5 rounded-full">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Popular tags */}
              {popularTags.length > 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Tag className="w-4 h-4 text-[#006A4E]" />
                    <h3 className="font-bold text-gray-800 dark:text-white text-sm">Popular Tags</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {popularTags.map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full hover:bg-[#006A4E]/10 hover:text-[#006A4E] transition-colors cursor-default">
                        #{tag}
                      </span>
                    ))}
                  </div>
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

              {/* RSS */}
              <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 rounded-2xl p-5 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shrink-0">
                  <Rss className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">Subscribe via RSS</p>
                  <p className="text-xs text-gray-500 mt-0.5">Stay updated with all new posts</p>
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
