'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Edit, Trash2, Building2, ChevronLeft, ChevronRight } from 'lucide-react';

interface Company {
  id: string;
  name: string;
  org_type: string;
  website: string;
  logo_color: string;
  logo_initials: string;
  contact_email: string;
  contact_phone: string;
  district: string;
  description: string;
  verified: boolean;
  created_at: string;
}

function CompanyModal({ company, onClose, onSave }: {
  company: Partial<Company> | null;
  onClose: () => void;
  onSave: (data: Partial<Company>) => Promise<void>;
}) {
  const [form, setForm] = useState<Partial<Company>>(company || {});
  const [saving, setSaving] = useState(false);
  const set = (f: string, v: unknown) => setForm(prev => ({ ...prev, [f]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 w-full max-w-lg shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{company?.id ? 'Edit Company' : 'Add Company'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Company Name *</label>
              <Input value={form.name || ''} onChange={e => set('name', e.target.value)} className="focus-visible:ring-[#006A4E]" required />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Organization Type</label>
              <select value={form.org_type || 'private'} onChange={e => set('org_type', e.target.value)}
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                {['govt','bank','ngo','private','Public','Multinational'].map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">District</label>
              <Input value={form.district || ''} onChange={e => set('district', e.target.value)} className="focus-visible:ring-[#006A4E]" placeholder="e.g. Dhaka" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Website</label>
              <Input value={form.website || ''} onChange={e => set('website', e.target.value)} placeholder="https://..." className="focus-visible:ring-[#006A4E]" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contact Email</label>
              <Input type="email" value={form.contact_email || ''} onChange={e => set('contact_email', e.target.value)} className="focus-visible:ring-[#006A4E]" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Contact Phone</label>
              <Input value={form.contact_phone || ''} onChange={e => set('contact_phone', e.target.value)} className="focus-visible:ring-[#006A4E]" />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Logo Color</label>
              <div className="flex gap-2">
                <input type="color" value={form.logo_color || '#006A4E'} onChange={e => set('logo_color', e.target.value)} className="w-10 h-10 rounded cursor-pointer border-0 p-0" />
                <Input value={form.logo_color || ''} onChange={e => set('logo_color', e.target.value)} className="focus-visible:ring-[#006A4E]" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Logo Initials</label>
              <Input maxLength={3} value={form.logo_initials || ''} onChange={e => set('logo_initials', e.target.value.toUpperCase())} className="focus-visible:ring-[#006A4E]" placeholder="e.g. BB" />
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={!!form.verified} onChange={e => set('verified', e.target.checked)} className="w-4 h-4 accent-[#006A4E]" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Verified Company</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 min-w-24">
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [modal, setModal] = useState<Partial<Company> | null | false>(false);
  const PER_PAGE = 12;

  const load = async () => {
    setLoading(true);
    let q = supabase.from('companies').select('*', { count: 'exact' });
    if (search) q = q.ilike('name', `%${search}%`);
    q = q.order('created_at', { ascending: false }).range((page-1)*PER_PAGE, page*PER_PAGE-1);
    const { data, count } = await q;
    setCompanies(data || []);
    setTotal(count || 0);
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, page]);

  const saveCompany = async (data: Partial<Company>) => {
    if (data.id) {
      await supabase.from('companies').update(data).eq('id', data.id);
      setCompanies(prev => prev.map(c => c.id === data.id ? { ...c, ...data } as Company : c));
    } else {
      const { data: created } = await supabase.from('companies').insert(data).select().single();
      if (created) { setCompanies(prev => [created, ...prev]); setTotal(t => t + 1); }
    }
    setModal(false);
  };

  const deleteCompany = async (id: string) => {
    if (!confirm('Delete this company?')) return;
    await supabase.from('companies').delete().eq('id', id);
    setCompanies(prev => prev.filter(c => c.id !== id));
    setTotal(t => t - 1);
  };

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-6">
      {modal !== false && (
        <CompanyModal company={modal} onClose={() => setModal(false)} onSave={saveCompany} />
      )}

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Companies</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total companies</p>
        </div>
        <Button onClick={() => setModal({})} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
          <Plus className="w-4 h-4" /> Add Company
        </Button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input placeholder="Search companies..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 focus-visible:ring-[#006A4E]" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? Array(6).fill(0).map((_, i) => (
          <div key={i} className="h-32 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 animate-pulse" />
        )) : companies.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">No companies found</div>
        ) : companies.map(company => (
          <div key={company.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white text-sm font-bold"
                  style={{ backgroundColor: company.logo_color || '#006A4E' }}>
                  {company.logo_initials || company.name?.slice(0,2).toUpperCase() || '??'}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{company.name}</p>
                  <p className="text-xs text-gray-500 truncate">{company.org_type?.toUpperCase() || ''}{company.district ? ` · ${company.district}` : ''}</p>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gray-400 hover:text-blue-600" onClick={() => setModal(company)}>
                  <Edit className="w-3.5 h-3.5" />
                </Button>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-gray-400 hover:text-red-600" onClick={() => deleteCompany(company.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              {company.verified && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">Verified</span>
              )}
              {company.website && (
                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-xs text-[#006A4E] hover:underline truncate">
                  {company.website.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">Showing {(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE, total)} of {total}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}><ChevronLeft className="w-4 h-4" /></Button>
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}><ChevronRight className="w-4 h-4" /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
