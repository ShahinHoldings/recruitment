import { notFound } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Newspaper, Clock, User, Eye, ChevronLeft, Tag, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';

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
    .select('id,slug,title,excerpt,category,cover_image,created_at,published_at')
    .eq('status', 'published')
    .eq('category', category)
    .neq('id', currentId)
    .limit(4);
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

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const related = await getRelated(post.category || '', post.id);
  await supabase.from('blog_posts').update({ view_count: (post.view_count || 0) + 1 }).eq('id', post.id);

  const tags: string[] = Array.isArray(post.tags) ? post.tags : [];
  const publishedAt = post.published_at || post.created_at;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="hover:text-[#006A4E] transition-colors">Home</Link>
          <ChevronLeft className="w-3 h-3 rotate-180" />
          <Link href="/jobs-news" className="hover:text-[#006A4E] transition-colors">Jobs News</Link>
          <ChevronLeft className="w-3 h-3 rotate-180" />
          <span className="text-gray-800 dark:text-gray-200 truncate">{post.title}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="lg:grid lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2">
            {post.category && (
              <span className="inline-block bg-[#006A4E]/10 text-[#006A4E] text-xs font-semibold px-3 py-1 rounded-full mb-4">
                {post.category}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white leading-tight">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-gray-500">
              {post.author_name && (
                <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> {post.author_name}</span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {new Date(publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              <span className="flex items-center gap-1.5"><Eye className="w-4 h-4" /> {post.view_count || 0} views</span>
            </div>

            {post.cover_image && (
              <div className="mt-6 rounded-2xl overflow-hidden">
                <img src={post.cover_image} alt={post.title} className="w-full object-cover" />
              </div>
            )}

            {post.excerpt && (
              <div className="mt-6 p-4 bg-[#006A4E]/5 border-l-4 border-[#006A4E] rounded-r-xl">
                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed italic">{post.excerpt}</p>
              </div>
            )}

            <div
              className="mt-6 text-gray-700 dark:text-gray-300 leading-relaxed text-sm sm:text-base prose prose-sm max-w-none dark:prose-invert prose-headings:text-gray-900 dark:prose-headings:text-white prose-a:text-[#006A4E] prose-blockquote:border-[#006A4E] prose-img:rounded-xl"
              dangerouslySetInnerHTML={{ __html: post.content || '' }}
            />

            {tags.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-2">
                <Tag className="w-4 h-4 text-gray-400 mt-0.5" />
                {tags.map((tag: string) => (
                  <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full">#{tag}</span>
                ))}
              </div>
            )}

            <div className="mt-10 pt-6 border-t border-gray-100 dark:border-gray-800">
              <Link href="/jobs-news" className="inline-flex items-center gap-2 text-[#006A4E] font-semibold hover:underline text-sm">
                <ChevronLeft className="w-4 h-4" /> Back to Jobs News
              </Link>
            </div>
          </div>

          <aside className="mt-10 lg:mt-0 space-y-6">
            {related.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
                <h3 className="font-bold text-gray-800 dark:text-white mb-4">Related Posts</h3>
                <div className="space-y-4">
                  {related.map(p => (
                    <Link key={p.id} href={`/jobs-news/${p.slug}`} className="flex gap-3 group">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                        {p.cover_image ? (
                          <img src={p.cover_image} alt={p.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Newspaper className="w-5 h-5 text-gray-400" /></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-[#006A4E] transition-colors">{p.title}</p>
                        <p className="text-xs text-gray-400 mt-1">{new Date(p.published_at || p.created_at).toLocaleDateString('en-GB')}</p>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link href="/jobs-news" className="flex items-center gap-1.5 text-sm text-[#006A4E] font-semibold mt-4 hover:underline">
                  View all posts <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
              <h3 className="font-bold text-gray-800 dark:text-white mb-3">Quick Links</h3>
              <div className="space-y-2">
                {[
                  { href: '/jobs', label: 'Browse All Jobs' },
                  { href: '/category/govt-jobs', label: 'Govt Jobs' },
                  { href: '/category/bank-jobs', label: 'Bank Jobs' },
                  { href: '/dashboard', label: 'My Dashboard' },
                ].map(link => (
                  <Link key={link.href} href={link.href} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-[#006A4E] transition-colors py-1">
                    <ArrowRight className="w-3.5 h-3.5" /> {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
