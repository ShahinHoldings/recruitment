'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronLeft, Save, Loader2, Trash2, Eye } from 'lucide-react';

function slugify(str: string) {
  return str.toLowerCase().replace(/[^\w\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-').trim();
}

const BLOG_CATEGORIES = ['Job Circular', 'Exam Notice', 'Admit Card', 'Result', 'Career Tips', 'News', 'Education'];

export default function EditBlogPostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});

  useEffect(() => {
    supabase.from('blog_posts').select('*').eq('id', id).single().then(({ data }) => {
      if (data) {
        setForm({ ...data, tags: Array.isArray(data.tags) ? data.tags.join(', ') : (data.tags || '') });
      }
      setLoading(false);
    });
  }, [id]);

  const set = (field: string, value: unknown) => setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = {
      ...form,
      tags: typeof form.tags === 'string'
        ? (form.tags as string).split(',').map((t: string) => t.trim()).filter(Boolean)
        : form.tags,
      published_at: form.status === 'published' && !form.published_at ? new Date().toISOString() : form.published_at,
    };
    const { error: err } = await supabase.from('blog_posts').update(payload).eq('id', id);
    if (err) { setError(err.message); setSaving(false); return; }
    router.push('/admin/blog');
  };

  const handleDelete = async () => {
    if (!confirm('Permanently delete this post?')) return;
    setDeleting(true);
    await supabase.from('blog_posts').delete().eq('id', id);
    router.push('/admin/blog');
  };

  const inputClass = "focus-visible:ring-[#006A4E]";
  const sectionClass = "bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4";

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#006A4E] border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/blog">
            <Button variant="ghost" size="sm" className="gap-1.5 text-gray-500"><ChevronLeft className="w-4 h-4" /> Back</Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Post</h1>
            <p className="text-sm text-gray-500 mt-0.5 truncate max-w-64">{form.title as string}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreview(!preview)} className="gap-2">
            <Eye className="w-4 h-4" /> {preview ? 'Editor' : 'Preview'}
          </Button>
          <Button variant="outline" onClick={handleDelete} disabled={deleting}
            className="gap-2 text-red-600 border-red-200 hover:bg-red-50">
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
          </Button>
        </div>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}

      {preview ? (
        <div className={sectionClass}>
          {!!form.cover_image && <img src={form.cover_image as string} alt="Cover" className="w-full h-48 object-cover rounded-xl" />}
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{(form.title as string) || 'Untitled'}</h1>
          <p className="text-gray-500 text-sm">{form.author_name as string} · {form.category as string}</p>
          {!!form.excerpt && <p className="text-gray-600 italic border-l-4 border-[#006A4E] pl-4">{form.excerpt as string}</p>}
          <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{(form.content as string) || ''}</div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className={sectionClass}>
            <h2 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">Post Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <Label>Post Title *</Label>
                <Input className={inputClass} value={(form.title as string) || ''} onChange={e => set('title', e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>URL Slug *</Label>
                <Input className={inputClass} value={(form.slug as string) || ''} onChange={e => set('slug', slugify(e.target.value))} required />
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <select value={(form.category as string) || 'Job Circular'} onChange={e => set('category', e.target.value)}
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                  {BLOG_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Author</Label>
                <Input className={inputClass} value={(form.author_name as string) || ''} onChange={e => set('author_name', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Tags (comma-separated)</Label>
                <Input className={inputClass} value={(form.tags as string) || ''} onChange={e => set('tags', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Cover Image URL</Label>
                <Input className={inputClass} value={(form.cover_image as string) || ''} onChange={e => set('cover_image', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Excerpt</Label>
                <Input className={inputClass} value={(form.excerpt as string) || ''} onChange={e => set('excerpt', e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <select value={(form.status as string) || 'draft'} onChange={e => set('status', e.target.value)}
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </div>

          <div className={sectionClass}>
            <h2 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">Content *</h2>
            <textarea value={(form.content as string) || ''} onChange={e => set('content', e.target.value)} rows={16} required
              className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-y font-mono" />
          </div>

          <div className="flex justify-end gap-3">
            <Link href="/admin/blog"><Button type="button" variant="outline">Cancel</Button></Link>
            <Button type="submit" disabled={saving} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 min-w-36">
              {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
