'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import RichTextEditor from '@/components/admin/RichTextEditor';
import { sanitizeHtml } from '@/lib/sanitize';
import { ChevronLeft, Save, Loader as Loader2, Eye, EyeOff, Upload, Search, Globe, Tag, Info, X, Image as ImageIcon, FileText, Link2, ExternalLink } from 'lucide-react';

function slugify(str: string) {
  return str.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim();
}

const CATEGORIES = ['Job Circular', 'Exam Notice', 'Admit Card', 'Result', 'Career Tips', 'News', 'Education'];

const SEO_TITLE_MAX = 60;
const SEO_DESC_MAX = 160;

function CharCount({ value, max }: { value: string; max: number }) {
  const len = value.length;
  const color = len > max ? 'text-red-500' : len > max * 0.85 ? 'text-amber-500' : 'text-gray-400';
  return (
    <span className={`text-xs ${color}`}>
      {len}/{max}
    </span>
  );
}

export default function NewBlogPostPage() {
  const router = useRouter();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');

  const [form, setForm] = useState({
    title: '', title_bn: '', slug: '',
    excerpt: '', excerpt_bn: '',
    content: '', content_bn: '',
    author_name: 'Admin',
    category: 'Job Circular',
    cover_image: '',
    tags: '',
    status: 'draft',
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
    canonical_url: '',
    circular_pdf: '',
    official_website: '',
    apply_online_url: '',
  });

  const set = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  const handleTitleChange = (v: string) => {
    setForm(f => ({
      ...f,
      title: v,
      slug: !f.slug || f.slug === slugify(f.title) ? slugify(v) : f.slug,
    }));
  };

  const uploadCoverImage = async (file: File) => {
    setUploadingCover(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `covers/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: upErr } = await supabase.storage.from('blog-images').upload(path, file, { upsert: false });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
      set('cover_image', data.publicUrl);
    } catch {
      setError('Cover image upload failed.');
    } finally {
      setUploadingCover(false);
    }
  };

  const uploadCircularPdf = async (file: File) => {
    setUploadingPdf(true);
    try {
      const path = `circulars/${Date.now()}-${Math.random().toString(36).slice(2)}.pdf`;
      const { error: upErr } = await supabase.storage.from('blog-images').upload(path, file, { upsert: false, contentType: 'application/pdf' });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
      set('circular_pdf', data.publicUrl);
    } catch {
      setError('PDF upload failed.');
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.content) { setError('Title and content are required.'); return; }
    setSaving(true);
    const { error: err } = await supabase.from('blog_posts').insert({
      title: form.title,
      title_bn: form.title_bn,
      slug: form.slug || slugify(form.title),
      excerpt: form.excerpt,
      excerpt_bn: form.excerpt_bn,
      content: form.content,
      content_bn: form.content_bn,
      author_name: form.author_name,
      category: form.category.toLowerCase(),
      cover_image: form.cover_image,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      status: form.status,
      meta_title: form.meta_title,
      meta_description: form.meta_description,
      meta_keywords: form.meta_keywords,
      canonical_url: form.canonical_url,
      circular_pdf: form.circular_pdf,
      official_website: form.official_website,
      apply_online_url: form.apply_online_url,
      view_count: 0,
      published_at: form.status === 'published' ? new Date().toISOString() : null,
    });
    if (err) { setError('Could not create the post. Please try again.'); setSaving(false); return; }
    router.push('/admin/blog');
  };

  const seoTitle = form.meta_title || form.title || 'Page Title';
  const seoDesc = form.meta_description || form.excerpt || 'Add a meta description to control how this post appears in search results.';
  const seoUrl = `recruitment.bd/jobs-news/${form.slug || 'url-slug'}`;

  const sc = 'bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6';

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/blog">
            <Button variant="ghost" size="sm" className="gap-1.5 text-gray-500 hover:text-gray-700">
              <ChevronLeft className="w-4 h-4" /> Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Write New Post</h1>
            <p className="text-xs text-gray-500 mt-0.5">Publishes at /jobs-news/{form.slug || '...'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setPreview(!preview)} className="gap-2">
            {preview ? <><EyeOff className="w-4 h-4" /> Editor</> : <><Eye className="w-4 h-4" /> Preview</>}
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto"><X className="w-4 h-4" /></button>
        </div>
      )}

      {preview ? (
        /* ── Preview Panel ── */
        <div className={sc}>
          {form.cover_image && (
            <img src={form.cover_image} alt="Cover" className="w-full max-h-64 object-cover rounded-xl mb-6" />
          )}
          <span className="inline-block bg-[#006A4E]/10 text-[#006A4E] text-xs font-semibold px-3 py-1 rounded-full mb-3">
            {form.category}
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white leading-tight">
            {form.title || 'Untitled Post'}
          </h1>
          <p className="text-gray-500 text-sm mt-2">{form.author_name} · {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          {form.excerpt && (
            <div className="mt-4 p-4 bg-[#006A4E]/5 border-l-4 border-[#006A4E] rounded-r-xl">
              <p className="text-gray-700 italic text-sm">{form.excerpt}</p>
            </div>
          )}
          <div
            className="mt-6 prose prose-sm max-w-none text-gray-700 dark:text-gray-300"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(form.content) || '<p class="text-gray-400">No content yet...</p>' }}
          />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Post Details */}
          <div className={sc + ' space-y-4'}>
            <h2 className="font-semibold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3 text-sm uppercase tracking-wide">
              Post Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1.5">
                <Label>Post Title <span className="text-red-500">*</span></Label>
                <Input
                  value={form.title}
                  onChange={e => handleTitleChange(e.target.value)}
                  placeholder="e.g. BPSC Job Circular 2026"
                  className="focus-visible:ring-[#006A4E]"
                  required
                />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <Label>Title (Bengali)</Label>
                <Input
                  value={form.title_bn}
                  onChange={e => set('title_bn', e.target.value)}
                  placeholder="বাংলায় শিরোনাম"
                  className="focus-visible:ring-[#006A4E] font-bengali"
                />
              </div>
              <div className="space-y-1.5">
                <Label>URL Slug <span className="text-red-500">*</span></Label>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-gray-400 whitespace-nowrap">jobs-news/</span>
                  <Input
                    value={form.slug}
                    onChange={e => set('slug', slugify(e.target.value))}
                    className="focus-visible:ring-[#006A4E]"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Category</Label>
                <select
                  value={form.category}
                  onChange={e => set('category', e.target.value)}
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E] dark:text-gray-200"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Author</Label>
                <Input
                  value={form.author_name}
                  onChange={e => set('author_name', e.target.value)}
                  className="focus-visible:ring-[#006A4E]"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Tags
                  <span className="text-xs font-normal text-gray-400">(comma-separated)</span>
                </Label>
                <Input
                  value={form.tags}
                  onChange={e => set('tags', e.target.value)}
                  placeholder="bpsc, govt jobs, circular 2026"
                  className="focus-visible:ring-[#006A4E]"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <select
                  value={form.status}
                  onChange={e => set('status', e.target.value)}
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E] dark:text-gray-200"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              {/* Excerpt */}
              <div className="md:col-span-2 space-y-1.5">
                <Label>Excerpt <span className="text-xs font-normal text-gray-400">(short summary shown in listings)</span></Label>
                <textarea
                  value={form.excerpt}
                  onChange={e => set('excerpt', e.target.value)}
                  rows={2}
                  placeholder="Brief summary of this post..."
                  className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-none dark:text-gray-200"
                />
              </div>
            </div>

            {/* Cover Image */}
            <div className="space-y-2 pt-1">
              <Label className="flex items-center gap-1.5"><ImageIcon className="w-3.5 h-3.5" /> Cover Image</Label>
              <div className="flex flex-col sm:flex-row gap-3">
                {form.cover_image ? (
                  <div className="relative w-full sm:w-48 h-28 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 shrink-0">
                    <img src={form.cover_image} alt="Cover" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => set('cover_image', '')}
                      className="absolute top-1.5 right-1.5 bg-black/60 text-white rounded-full p-0.5 hover:bg-black/80"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    disabled={uploadingCover}
                    className="w-full sm:w-48 h-28 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:border-[#006A4E] hover:text-[#006A4E] transition-colors shrink-0"
                  >
                    {uploadingCover ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Upload className="w-5 h-5" />
                        <span className="text-xs">Upload cover</span>
                      </>
                    )}
                  </button>
                )}
                <div className="flex-1 space-y-1.5">
                  <p className="text-xs text-gray-500">Or paste an image URL:</p>
                  <Input
                    value={form.cover_image}
                    onChange={e => set('cover_image', e.target.value)}
                    placeholder="https://images.pexels.com/..."
                    className="focus-visible:ring-[#006A4E] text-sm"
                  />
                  <p className="text-xs text-gray-400">Recommended: 1200×630px for best social sharing</p>
                </div>
              </div>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) uploadCoverImage(f);
                  e.target.value = '';
                }}
              />
            </div>

            {/* Official Circular PDF */}
            <div className="space-y-2 pt-1 border-t border-gray-100 dark:border-gray-700 mt-2">
              <Label className="flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-red-500" /> Official Circular PDF</Label>
              <div className="flex flex-col sm:flex-row gap-3 items-start">
                {form.circular_pdf ? (
                  <div className="flex items-center gap-2 px-3 py-2 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-xl text-sm flex-1">
                    <FileText className="w-4 h-4 text-red-500 shrink-0" />
                    <a href={form.circular_pdf} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline truncate text-xs font-medium flex-1">
                      {form.circular_pdf.split('/').pop()}
                    </a>
                    <button type="button" onClick={() => set('circular_pdf', '')} className="text-gray-400 hover:text-red-500 shrink-0">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => pdfInputRef.current?.click()}
                    disabled={uploadingPdf}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-red-200 dark:border-red-900/30 text-red-500 hover:border-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-sm font-medium shrink-0"
                  >
                    {uploadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {uploadingPdf ? 'Uploading...' : 'Upload PDF'}
                  </button>
                )}
                <div className="flex-1 space-y-1.5 w-full">
                  <p className="text-xs text-gray-500">Or paste PDF URL:</p>
                  <Input
                    value={form.circular_pdf}
                    onChange={e => set('circular_pdf', e.target.value)}
                    placeholder="https://..."
                    className="focus-visible:ring-[#006A4E] text-sm"
                  />
                </div>
              </div>
              <input
                ref={pdfInputRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={e => {
                  const f = e.target.files?.[0];
                  if (f) uploadCircularPdf(f);
                  e.target.value = '';
                }}
              />
              <p className="text-xs text-gray-400">Upload the official circular PDF — visitors will be able to view and download it.</p>
            </div>

            {/* Action Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-gray-100 dark:border-gray-700 mt-2">
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-blue-500" /> Official Website</Label>
                <Input
                  value={form.official_website}
                  onChange={e => set('official_website', e.target.value)}
                  placeholder="https://bpsc.gov.bd"
                  className="focus-visible:ring-[#006A4E]"
                />
                <p className="text-xs text-gray-400">The official organization/ministry website</p>
              </div>
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5"><Link2 className="w-3.5 h-3.5 text-green-500" /> Apply Online URL</Label>
                <Input
                  value={form.apply_online_url}
                  onChange={e => set('apply_online_url', e.target.value)}
                  placeholder="https://apply.teletalk.com.bd/..."
                  className="focus-visible:ring-[#006A4E]"
                />
                <p className="text-xs text-gray-400">Direct link for online applications</p>
              </div>
            </div>
          </div>

          {/* Content + SEO tabs */}
          <div className={sc + ' space-y-4'}>
            <div className="flex gap-1 border-b border-gray-100 dark:border-gray-700 -mx-6 px-6 pb-0">
              {(['content', 'seo'] as const).map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 px-4 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
                    activeTab === tab
                      ? 'border-[#006A4E] text-[#006A4E]'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab === 'content' ? 'Content' : (
                    <span className="flex items-center gap-1.5"><Search className="w-3.5 h-3.5" /> SEO & Meta</span>
                  )}
                </button>
              ))}
            </div>

            {activeTab === 'content' && (
              <div className="space-y-3 pt-1">
                <RichTextEditor
                  value={form.content}
                  onChange={v => set('content', v)}
                  placeholder="Write your post content here... Use the toolbar to format text, add headings, lists, images and more."
                  minHeight={400}
                />
                <div className="space-y-1.5">
                  <Label>Bengali Content <span className="text-xs font-normal text-gray-400">(optional)</span></Label>
                  <RichTextEditor
                    value={form.content_bn}
                    onChange={v => set('content_bn', v)}
                    placeholder="বাংলায় কন্টেন্ট লিখুন..."
                    minHeight={200}
                  />
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="space-y-6 pt-2">
                {/* Google preview */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Google Search Preview</span>
                  </div>
                  <div className="px-5 py-4 bg-white dark:bg-gray-900">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-5 h-5 rounded-full bg-[#006A4E] flex items-center justify-center">
                        <span className="text-white text-[8px] font-bold">R</span>
                      </div>
                      <div>
                        <p className="text-xs text-gray-700 dark:text-gray-300 leading-none">recruitment.bd</p>
                        <p className="text-xs text-gray-400 truncate max-w-xs">{seoUrl}</p>
                      </div>
                    </div>
                    <h3 className="text-[#1a0dab] dark:text-[#8ab4f8] text-lg font-medium hover:underline cursor-pointer truncate">
                      {seoTitle.length > SEO_TITLE_MAX ? seoTitle.slice(0, SEO_TITLE_MAX) + '...' : seoTitle}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2 leading-snug">
                      {seoDesc.replace(/<[^>]*>/g, '').slice(0, SEO_DESC_MAX) || 'No description.'}
                    </p>
                  </div>
                </div>

                {/* SEO fields */}
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label>Meta Title</Label>
                      <CharCount value={form.meta_title} max={SEO_TITLE_MAX} />
                    </div>
                    <Input
                      value={form.meta_title}
                      onChange={e => set('meta_title', e.target.value)}
                      placeholder={form.title || 'Leave blank to use post title'}
                      className="focus-visible:ring-[#006A4E]"
                      maxLength={80}
                    />
                    <p className="text-xs text-gray-400">Recommended: 50–60 characters. Leave blank to use Post Title.</p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label>Meta Description</Label>
                      <CharCount value={form.meta_description} max={SEO_DESC_MAX} />
                    </div>
                    <textarea
                      value={form.meta_description}
                      onChange={e => set('meta_description', e.target.value)}
                      rows={3}
                      maxLength={200}
                      placeholder={form.excerpt || 'Describe this post for search engines (150–160 characters)...'}
                      className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-none dark:text-gray-200"
                    />
                    <p className="text-xs text-gray-400">Recommended: 150–160 characters. Leave blank to use Excerpt.</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5">
                      Meta Keywords
                      <span className="text-xs font-normal text-gray-400">(comma-separated)</span>
                    </Label>
                    <Input
                      value={form.meta_keywords}
                      onChange={e => set('meta_keywords', e.target.value)}
                      placeholder="bpsc job circular, govt job 2026, bangladesh jobs"
                      className="focus-visible:ring-[#006A4E]"
                    />
                    <p className="text-xs text-gray-400">3–8 keywords relevant to this post.</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" /> Canonical URL
                      <span className="text-xs font-normal text-gray-400">(optional)</span>
                    </Label>
                    <Input
                      value={form.canonical_url}
                      onChange={e => set('canonical_url', e.target.value)}
                      placeholder="https://recruitment.bd/jobs-news/..."
                      className="focus-visible:ring-[#006A4E]"
                    />
                    <p className="text-xs text-gray-400">Only set if this content is republished from elsewhere.</p>
                  </div>
                </div>

                {/* AI Tips */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-xl p-4 border border-blue-100 dark:border-blue-900/50">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 text-sm mb-3 flex items-center gap-2">
                    <span className="text-lg">✦</span> AI & SEO Recommendations
                  </h4>
                  <ul className="space-y-2 text-xs text-blue-800 dark:text-blue-300">
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-blue-400">→</span>
                      <span><strong>Title:</strong> Include the job title, organization name, and year (e.g. &quot;BPSC Assistant Director Circular 2026&quot;)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-blue-400">→</span>
                      <span><strong>Description:</strong> Lead with the most important info — vacancy count, deadline, qualification. Use natural language.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-blue-400">→</span>
                      <span><strong>Content:</strong> Use H2/H3 headings for sections like &quot;Eligibility&quot;, &quot;How to Apply&quot;, &quot;Important Dates&quot;. This helps AI summarize your page.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-blue-400">→</span>
                      <span><strong>Keywords:</strong> Include Bengali transliterations (e.g. &quot;chakri biggapon&quot;) for broader reach.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-0.5 text-blue-400">→</span>
                      <span><strong>Images:</strong> Use descriptive alt text when inserting images — screen readers and AI models use this.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <Link href="/admin/blog">
              <Button type="button" variant="outline">Cancel</Button>
            </Link>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => {
                  set('status', 'draft');
                  setTimeout(() => {
                    const btn = document.getElementById('submit-btn') as HTMLButtonElement;
                    btn?.click();
                  }, 0);
                }}
              >
                Save Draft
              </Button>
              <Button
                id="submit-btn"
                type="submit"
                disabled={saving}
                className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 min-w-36"
              >
                {saving
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                  : <><Save className="w-4 h-4" /> {form.status === 'published' ? 'Publish Post' : 'Save Draft'}</>
                }
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
