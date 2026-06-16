import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Newspaper, Clock, User, Star, ArrowRight } from 'lucide-react';

async function getBlogPosts() {
  const { data } = await supabase
    .from('blog_posts')
    .select('id,slug,title,excerpt,author_name,category,cover_image,view_count,created_at,published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  return data || [];
}

function PostCard({ post, featured = false }: { post: Record<string, unknown>; featured?: boolean }) {
  const slug = post.slug as string;
  const title = post.title as string;
  const excerpt = post.excerpt as string;
  const authorName = post.author_name as string;
  const category = post.category as string;
  const coverImage = post.cover_image as string;
  const publishedAt = (post.published_at || post.created_at) as string;

  return (
    <Link href={`/jobs-news/${slug}`}>
      <article className={`group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-lg transition-all duration-300 ${featured ? 'sm:flex' : ''}`}>
        <div className={`relative overflow-hidden bg-gray-100 dark:bg-gray-800 ${featured ? 'sm:w-64 sm:shrink-0' : 'aspect-[16/9]'}`}>
          {coverImage ? (
            <img src={coverImage} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center min-h-[160px]">
              <Newspaper className="w-12 h-12 text-gray-300" />
            </div>
          )}
          {category && (
            <span className="absolute top-3 left-3 bg-[#006A4E] text-white text-xs font-semibold px-2.5 py-1 rounded-full">{category}</span>
          )}
        </div>
        <div className="p-5 flex flex-col flex-1">
          <h2 className={`font-bold text-gray-900 dark:text-white group-hover:text-[#006A4E] transition-colors line-clamp-2 ${featured ? 'text-xl' : 'text-base'}`}>
            {title}
          </h2>
          {excerpt && <p className="text-gray-500 text-sm mt-2 line-clamp-2 flex-1">{excerpt}</p>}
          <div className="flex items-center gap-4 mt-4 text-xs text-gray-400">
            {authorName && <span className="flex items-center gap-1"><User className="w-3 h-3" /> {authorName}</span>}
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export default async function JobsNewsPage() {
  const posts = await getBlogPosts();
  const categorySet = new Set(posts.map(p => p.category as string).filter(Boolean));
  const categories = Array.from(categorySet);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#006A4E]/10 flex items-center justify-center">
              <Newspaper className="w-5 h-5 text-[#006A4E]" />
            </div>
            <span className="text-[#006A4E] font-semibold text-sm">Jobs News</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">চাকরির সংবাদ</h1>
          <p className="text-gray-500 mt-2">Latest job circulars, exam notices, admit cards, and career news from Bangladesh</p>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {categories.map(cat => (
                <span key={cat} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-full font-medium">{cat}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {posts.length === 0 ? (
          <div className="text-center py-24">
            <Newspaper className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-400">No posts yet</h2>
            <p className="text-gray-400 mt-1">Check back soon for the latest job news.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map(post => (
              <PostCard key={post.id as string} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
