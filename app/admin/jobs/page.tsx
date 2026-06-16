'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Plus, Search, Edit, Trash2, Star, Eye, Filter,
  ChevronLeft, ChevronRight, MoreVertical, CheckCircle, XCircle,
  Pin, ExternalLink, Mail, XCircle as CloseIcon,
} from 'lucide-react';

interface Job {
  id: string;
  slug: string;
  title_en: string;
  org_name: string;
  category: string;
  org_type: string;
  deadline: string;
  posted_date: string;
  is_featured: boolean;
  is_pinned?: boolean;
  apply_method?: string;
  status?: string;
  view_count: number;
  vacancies: number;
}

const categoryColors: Record<string, string> = {
  'govt-jobs': 'bg-green-100 text-green-700',
  'bank-jobs': 'bg-blue-100 text-blue-700',
  'ngo-jobs': 'bg-orange-100 text-orange-700',
  'private-jobs': 'bg-purple-100 text-purple-700',
  'defence-jobs': 'bg-gray-100 text-gray-700',
  'teaching-jobs': 'bg-pink-100 text-pink-700',
  'it-jobs': 'bg-cyan-100 text-cyan-700',
  'health-jobs': 'bg-red-100 text-red-700',
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);
  const PER_PAGE = 10;

  const loadJobs = async () => {
    setLoading(true);
    let query = supabase.from('jobs').select('*', { count: 'exact' });
    if (search) query = query.ilike('title_en', `%${search}%`);
    if (filterCat) query = query.eq('category', filterCat);
    query = query.order('created_at', { ascending: false })
      .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
    const { data, count } = await query;
    setJobs(data || []);
    setTotal(count || 0);
    setLoading(false);
  };

  useEffect(() => { loadJobs(); }, [search, filterCat, page]);

  const toggleFeatured = async (id: string, current: boolean) => {
    await supabase.from('jobs').update({ is_featured: !current }).eq('id', id);
    setJobs(prev => prev.map(j => j.id === id ? { ...j, is_featured: !current } : j));
  };

  const togglePinned = async (id: string, current: boolean) => {
    await supabase.from('jobs').update({ is_pinned: !current }).eq('id', id);
    setJobs(prev => prev.map(j => j.id === id ? { ...j, is_pinned: !current } : j));
  };

  const switchApplyMode = async (id: string, current: string | undefined) => {
    const modes = ['internal', 'external', 'email'];
    const currentIndex = modes.indexOf(current || 'internal');
    const nextMode = modes[(currentIndex + 1) % modes.length];
    await supabase.from('jobs').update({ apply_method: nextMode }).eq('id', id);
    setJobs(prev => prev.map(j => j.id === id ? { ...j, apply_method: nextMode } : j));
  };

  const closeJob = async (id: string) => {
    if (!confirm('Close this job? It will no longer be visible to applicants.')) return;
    await supabase.from('jobs').update({ status: 'closed' }).eq('id', id);
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status: 'closed' } : j));
  };

  const deleteJob = async (id: string) => {
    if (!confirm('Delete this job? This cannot be undone.')) return;
    setDeleting(id);
    await supabase.from('jobs').delete().eq('id', id);
    setJobs(prev => prev.filter(j => j.id !== id));
    setTotal(t => t - 1);
    setDeleting(null);
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Job Circulars</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total jobs</p>
        </div>
        <Link href="/admin/jobs/new">
          <Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
            <Plus className="w-4 h-4" /> Post New Job
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search jobs..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 focus-visible:ring-[#006A4E]"
          />
        </div>
        <select
          value={filterCat}
          onChange={e => { setFilterCat(e.target.value); setPage(1); }}
          className="border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
        >
          <option value="">All Categories</option>
          {['govt-jobs','bank-jobs','ngo-jobs','private-jobs','defence-jobs','teaching-jobs','it-jobs','health-jobs'].map(c => (
            <option key={c} value={c}>{c.replace('-jobs','').replace('-',' ').toUpperCase()}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Job Title</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden sm:table-cell">Organization</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Deadline</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell">Views</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Featured</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 hidden lg:table-cell xl:table-cell">Apply Mode</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(8).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : jobs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-500">No jobs found</td>
                </tr>
              ) : (
                jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-1">{job.title_en}</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <p className="text-gray-600 dark:text-gray-400 line-clamp-1">{job.org_name}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[job.category] || 'bg-gray-100 text-gray-700'}`}>
                        {job.category.replace('-jobs', '')}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500">
                      {new Date(job.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="flex items-center gap-1 text-gray-500">
                        <Eye className="w-3.5 h-3.5" /> {job.view_count}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleFeatured(job.id, job.is_featured)}
                        className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full transition-colors ${
                          job.is_featured
                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                        {job.is_featured ? 'Featured' : 'Plain'}
                      </button>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell xl:table-cell">
                      <button
                        onClick={() => switchApplyMode(job.id, job.apply_method)}
                        className={`text-xs font-semibold px-2 py-1 rounded-full transition-colors ${
                          job.apply_method === 'external'
                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                            : job.apply_method === 'email'
                            ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {job.apply_method === 'external' ? (
                          <span className="flex items-center gap-1"><ExternalLink className="w-3 h-3" /> External</span>
                        ) : job.apply_method === 'email' ? (
                          <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> Email</span>
                        ) : (
                          <span>Portal</span>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/jobs/${job.slug}`} target="_blank">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-500 hover:text-[#006A4E]">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-gray-500 hover:text-orange-600"
                          onClick={() => togglePinned(job.id, job.is_pinned || false)}
                        >
                          <Pin className={`w-4 h-4 ${job.is_pinned ? 'fill-orange-500 text-orange-500' : ''}`} />
                        </Button>
                        <Link href={`/admin/jobs/${job.id}`}>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-500 hover:text-blue-600">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-gray-500 hover:text-red-600"
                          onClick={() => closeJob(job.id)}
                          disabled={job.status === 'closed'}
                        >
                          <CloseIcon className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-gray-500 hover:text-red-600"
                          onClick={() => deleteJob(job.id)}
                          disabled={deleting === job.id}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, total)} of {total}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
