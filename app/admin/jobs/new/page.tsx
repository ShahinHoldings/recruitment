'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ChevronLeft, Save, Loader2 } from 'lucide-react';

const CATEGORIES = ['govt-jobs','bank-jobs','ngo-jobs','private-jobs','defence-jobs','teaching-jobs','it-jobs','health-jobs'];
const ORG_TYPES = ['govt','bank','ngo','private','Public','Multinational'];
const DISTRICTS = ['Dhaka','Chittagong','Sylhet','Rajshahi','Khulna','Barisal','Rangpur','Mymensingh','Comilla','Narayanganj','Gazipur','Tangail','Jessore','Bogra','Dinajpur'];

function slugify(str: string) {
  return str.toLowerCase().replace(/[^\w\s-]/g,'').replace(/\s+/g,'-').replace(/-+/g,'-').trim();
}

export default function NewJobPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title_en: '', title_bn: '', slug: '',
    org_name: '', org_name_bn: '',
    org_type: 'govt', category: 'govt-jobs',
    location: 'Dhaka', vacancies: 1,
    salary_min: 0, salary_max: 0,
    deadline: '', posted_date: new Date().toISOString().split('T')[0],
    description: '', education_req: '', experience_req: '',
    age_limit: '', gender: '', how_to_apply: '',
    is_featured: false,
    logo_color: '#006A4E', logo_initials: '',
  });

  const set = (field: string, value: unknown) => setForm(f => ({ ...f, [field]: value }));

  const handleTitleChange = (v: string) => {
    set('title_en', v);
    if (!form.slug || form.slug === slugify(form.title_en)) {
      set('slug', slugify(v));
    }
    if (!form.logo_initials) {
      set('logo_initials', v.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.title_en || !form.org_name || !form.deadline) {
      setError('Title, organization, and deadline are required.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.from('jobs').insert({
      ...form,
      view_count: 0,
      slug: form.slug || slugify(form.title_en),
    });
    if (err) { setError('Could not create the job. Please try again.'); setSaving(false); return; }
    router.push('/admin/jobs');
  };

  const inputClass = "focus-visible:ring-[#006A4E]";
  const sectionClass = "bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4";

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/jobs">
          <Button variant="ghost" size="sm" className="gap-1.5 text-gray-500">
            <ChevronLeft className="w-4 h-4" /> Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Post New Job</h1>
          <p className="text-sm text-gray-500 mt-0.5">Fill in the details to publish a job circular</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className={sectionClass}>
          <h2 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Job Title (English) *</Label>
              <Input className={inputClass} value={form.title_en} onChange={e => handleTitleChange(e.target.value)} placeholder="e.g. Senior Software Engineer" required />
            </div>
            <div className="space-y-1.5">
              <Label>Job Title (Bengali)</Label>
              <Input className={inputClass} value={form.title_bn} onChange={e => set('title_bn', e.target.value)} placeholder="বাংলায় পদের নাম" />
            </div>
            <div className="space-y-1.5">
              <Label>URL Slug *</Label>
              <Input className={inputClass} value={form.slug} onChange={e => set('slug', slugify(e.target.value))} placeholder="auto-generated-from-title" required />
            </div>
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <select value={form.category} onChange={e => set('category', e.target.value)}
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('-jobs','').replace('-',' ').toUpperCase()}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Organization */}
        <div className={sectionClass}>
          <h2 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">Organization</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Organization Name (EN) *</Label>
              <Input className={inputClass} value={form.org_name} onChange={e => set('org_name', e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Organization Name (BN)</Label>
              <Input className={inputClass} value={form.org_name_bn} onChange={e => set('org_name_bn', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Organization Type</Label>
              <select value={form.org_type} onChange={e => set('org_type', e.target.value)}
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                {ORG_TYPES.map(t => <option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Location</Label>
              <select value={form.location} onChange={e => set('location', e.target.value)}
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                <option value="Anywhere in Bangladesh">Anywhere in Bangladesh</option>
                {DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Logo Color</Label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.logo_color} onChange={e => set('logo_color', e.target.value)} className="w-10 h-10 rounded cursor-pointer border-0 p-0" />
                <Input className={inputClass} value={form.logo_color} onChange={e => set('logo_color', e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Logo Initials (2 chars)</Label>
              <Input className={inputClass} maxLength={3} value={form.logo_initials} onChange={e => set('logo_initials', e.target.value.toUpperCase())} placeholder="e.g. BB" />
            </div>
          </div>
        </div>

        {/* Job Details */}
        <div className={sectionClass}>
          <h2 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">Job Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Vacancies</Label>
              <Input className={inputClass} type="number" min={1} value={form.vacancies} onChange={e => set('vacancies', parseInt(e.target.value)||1)} />
            </div>
            <div className="space-y-1.5">
              <Label>Min Salary (৳)</Label>
              <Input className={inputClass} type="number" min={0} value={form.salary_min} onChange={e => set('salary_min', parseInt(e.target.value)||0)} />
            </div>
            <div className="space-y-1.5">
              <Label>Max Salary (৳)</Label>
              <Input className={inputClass} type="number" min={0} value={form.salary_max} onChange={e => set('salary_max', parseInt(e.target.value)||0)} />
            </div>
            <div className="space-y-1.5">
              <Label>Posted Date</Label>
              <Input className={inputClass} type="date" value={form.posted_date} onChange={e => set('posted_date', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Application Deadline *</Label>
              <Input className={inputClass} type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} required />
            </div>
            <div className="space-y-1.5 flex items-end gap-2 pb-0.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_featured} onChange={e => set('is_featured', e.target.checked)}
                  className="w-4 h-4 accent-[#006A4E]" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured Job</span>
              </label>
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div className={sectionClass}>
          <h2 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">Requirements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Education Requirement</Label>
              <Input className={inputClass} value={form.education_req} onChange={e => set('education_req', e.target.value)} placeholder="e.g. Bachelor's in Computer Science" />
            </div>
            <div className="space-y-1.5">
              <Label>Experience Requirement</Label>
              <Input className={inputClass} value={form.experience_req} onChange={e => set('experience_req', e.target.value)} placeholder="e.g. 3-5 years in relevant field" />
            </div>
            <div className="space-y-1.5">
              <Label>Age Limit</Label>
              <Input className={inputClass} value={form.age_limit} onChange={e => set('age_limit', e.target.value)} placeholder="e.g. 18-35 years" />
            </div>
            <div className="space-y-1.5">
              <Label>Gender Preference</Label>
              <select value={form.gender} onChange={e => set('gender', e.target.value)}
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
                <option value="">Any / Not specified</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Any">Any</option>
              </select>
            </div>
          </div>
        </div>

        {/* Description & How to Apply */}
        <div className={sectionClass}>
          <h2 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3">Description & Application</h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Job Description</Label>
              <textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                rows={6}
                placeholder="Describe the job responsibilities, work environment, benefits, etc."
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-y"
              />
            </div>
            <div className="space-y-1.5">
              <Label>How to Apply</Label>
              <textarea
                value={form.how_to_apply}
                onChange={e => set('how_to_apply', e.target.value)}
                rows={4}
                placeholder="Instructions for applying — online portal, email, or walk-in details."
                className="w-full border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-y"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Link href="/admin/jobs">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={saving} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 min-w-32">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Post Job</>}
          </Button>
        </div>
      </form>
    </div>
  );
}
